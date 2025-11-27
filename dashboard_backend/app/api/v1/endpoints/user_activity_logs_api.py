# user_activity_logs_api.py
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import date
from core.database import get_db

user_activity_router = APIRouter()

# Category styling — matches your beautiful frontend
CATEGORY_DISPLAY = {
    "affirmations": {"name": "Affirmations", "color": "bg-pink-100 text-pink-700 border-pink-200"},
    "meditations": {"name": "Meditations", "color": "bg-indigo-100 text-indigo-700 border-indigo-200"},
    "gratitude": {"name": "Gratitude", "color": "bg-yellow-100 text-yellow-700 border-yellow-200"},
    "breathing": {"name": "Breathing", "color": "bg-blue-100 text-blue-700 border-blue-200"},
    "journaling": {"name": "Journaling", "color": "bg-green-100 text-green-700 border-green-200"},
    "manifestation": {"name": "Manifestation", "color": "bg-purple-100 text-purple-700 border-purple-200"},
    "manifestations": {"name": "Manifestations", "color": "bg-purple-100 text-purple-700 border-purple-200"},
    "frequency": {"name": "Frequency", "color": "bg-orange-100 text-orange-700 border-orange-200"},
    "conversations": {"name": "Conversations", "color": "bg-teal-100 text-teal-700 border-teal-200"},
    "app_usage": {"name": "App Usage", "color": "bg-gray-100 text-gray-700 border-gray-200"},
}

def get_screen_activity_query(user_id: int, start_date: date = None, end_date: date = None):
    date_filter = ""
    params = {"user_id": user_id}
    if start_date:
        date_filter += " AND DATE(screen_log_occurred_at) >= :start_date"
        params["start_date"] = start_date
    if end_date:
        date_filter += " AND DATE(screen_log_occurred_at) <= :end_date"
        params["end_date"] = end_date

    query = f"""
    SELECT
        screen_log_name,
        SUM(screen_log_time_sec) as total_seconds,
        COUNT(*) as session_count,
        MAX(screen_log_occurred_at) as last_activity
    FROM public.screen_logger
    WHERE ilo_user_id = :user_id
    {date_filter}
    GROUP BY screen_log_name
    """
    return query, params

def get_lifecycle_totals_query(user_id: int, start_date: date = None, end_date: date = None):
    date_filter = ""
    params = {"user_id": user_id}
    if start_date:
        date_filter += " AND DATE(lifecycle_created_at) >= :start_date"
        params["start_date"] = start_date
    if end_date:
        date_filter += " AND DATE(lifecycle_created_at) <= :end_date"
        params["end_date"] = end_date

    query = f"""
    SELECT
        COALESCE(SUM(lifecycle_duration_sec), 0) as total_app_seconds,
        MAX(lifecycle_device),
        MAX(lifecycle_platform)
    FROM public.app_lifecycle_logs
    WHERE ilo_user_id = :user_id
      AND lifecycle_event_type = 'foreground'
    {date_filter}
    """
    return query, params


@user_activity_router.get("/api/user-activity/{user_id}")
async def get_user_activity(
    user_id: int,
    start_date: date = Query(None),
    end_date: date = Query(None),
    db: Session = Depends(get_db)
):
    try:
        # === 1. GET USER FULL NAME FROM ilo_register ===
        name_query = text("""
            SELECT COALESCE(TRIM(reg_fname) || ' ' || TRIM(reg_lname), 'User')
            FROM public.ilo_register 
            WHERE ilo_user_id = :user_id
        """)
        full_name = db.execute(name_query, {"user_id": user_id}).scalar() or "User"

        # === 2. GET PROFILE IMAGE FROM ilo_profile (latest one) ===
        profile_query = text("""
            SELECT ilo_profile_image 
            FROM public.ilo_profile 
            WHERE ilo_user_id = :user_id 
              AND ilo_profile_image IS NOT NULL 
              AND ilo_profile_image != ''
            ORDER BY ilo_profile_id DESC 
            LIMIT 1
        """)
        profile_image_url = db.execute(profile_query, {"user_id": user_id}).scalar()

        # === 3. GET TOTAL APP TIME FROM LIFECYCLE ===
        lifecycle_query, lifecycle_params = get_lifecycle_totals_query(user_id, start_date, end_date)
        lifecycle_result = db.execute(text(lifecycle_query), lifecycle_params).fetchone()

        total_app_seconds = int(lifecycle_result[0]) if lifecycle_result else 0
        device = lifecycle_result[1] or "Unknown Device"
        platform = lifecycle_result[2] or "Unknown"

        # === 4. GET LATEST PRESENCE SCORE ===
        presence_query = text("""
            SELECT presence_score 
            FROM public.presence_score_daily 
            WHERE ilo_user_id = :user_id 
            ORDER BY date_recorded DESC, updated_at DESC 
            LIMIT 1
        """)
        presence_result = db.execute(presence_query, {"user_id": user_id}).scalar()
        presence_score = float(presence_result) if presence_result else None

        # === 5. GET SCREEN ACTIVITIES ===
        screen_query, screen_params = get_screen_activity_query(user_id, start_date, end_date)
        screen_rows = db.execute(text(screen_query), screen_params).fetchall()

        # Build usage map
        usage_map = {}
        for row in screen_rows:
            key = (row[0] or "app_usage").strip().lower().replace(" ", "_")
            usage_map[key] = {
                "total_time_sec": int(row[1]) if row[1] else 0,
                "session_count": row[2] or 0,
                "last_accessed": row[3].isoformat() if row[3] else None
            }

        # === 6. ALL CATEGORIES (always show, even if 0) ===
        ALL_CATEGORIES = {
            "manifestation": {"name": "Manifestation", "color": "bg-purple-100 text-purple-700 border-purple-200"},
            "frequency": {"name": "Frequency", "color": "bg-orange-100 text-orange-700 border-orange-200"},
            "breathing": {"name": "Breathing", "color": "bg-blue-100 text-blue-700 border-blue-200"},
            "affirmations": {"name": "Affirmations", "color": "bg-pink-100 text-pink-700 border-pink-200"},
            "meditations": {"name": "Meditations", "color": "bg-indigo-100 text-indigo-700 border-indigo-200"},
            "gratitude": {"name": "Gratitude", "color": "bg-yellow-100 text-yellow-700 border-yellow-200"},
            "journaling": {"name": "Journaling", "color": "bg-green-100 text-green-700 border-green-200"},
            "conversations": {"name": "Conversations", "color": "bg-teal-100 text-teal-700 border-teal-200"},
        }

        activities = []
        for key, info in ALL_CATEGORIES.items():
            usage = usage_map.get(key, {
                "total_time_sec": 0,
                "session_count": 0,
                "last_accessed": None
            })

            activities.append({
                "screen_log_name": key,
                "display_name": info["name"],
                "total_time_sec": usage["total_time_sec"],
                "session_count": usage["session_count"],
                "last_accessed": usage["last_accessed"],
                "device": device,
                "platform": platform,
                "color": info["color"]
            })

        # Sort by usage
        activities.sort(key=lambda x: x["total_time_sec"], reverse=True)

        return {
            "success": True,
            "user_id": user_id,
            "user_name": full_name.strip(),
            "profile_image": profile_image_url or None,  # ← Will be null → frontend shows avatar
            "presence_score": presence_score,
            "total_app_time_sec": total_app_seconds,
            "activities": activities
        }

    except Exception as e:
        print(f"Error in /api/user-activity/{user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")