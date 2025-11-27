# category_dashboard_api_final.py - Complete API with ALL Categories
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import date
from core.database import get_db

category_dashboard_router = APIRouter()

def get_user_basic_info(db: Session, user_id: int):
    """Get basic user information with profile image"""
    # Get basic user info
    query = text("""
        SELECT 
            COALESCE(TRIM(reg_fname) || ' ' || TRIM(reg_lname), 'User') as full_name,
            reg_email
        FROM public.ilo_register 
        WHERE ilo_user_id = :user_id
    """)
    
    result = db.execute(query, {"user_id": int(user_id)}).fetchone()
    if not result:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get profile image (latest one)
    profile_query = text("""
        SELECT ilo_profile_image 
        FROM public.ilo_profile 
        WHERE ilo_user_id = :user_id 
        AND ilo_profile_image IS NOT NULL 
        AND ilo_profile_image != ''
        ORDER BY ilo_profile_id DESC 
        LIMIT 1
    """)
    
    try:
        profile_result = db.execute(profile_query, {"user_id": int(user_id)}).fetchone()
        profile_image = profile_result[0] if profile_result else None
    except Exception as e:
        print(f"Profile image query error: {e}")
        profile_image = None
    
    return {
        "name": result[0] or "User",
        "email": result[1] or "",
        "profile_image": profile_image,
        "country": "",
        "age": "",
        "gender": ""
    }

def get_screen_time_data(db: Session, user_id: int, screen_log_name: str):
    """Get screen time data for specific category"""
    try:
        query = text("""
            SELECT
                COALESCE(SUM(screen_log_time_sec), 0) as total_time_sec,
                COUNT(*) as total_sessions,
                MAX(screen_log_occurred_at) as last_activity
            FROM public.screen_logger
            WHERE ilo_user_id = :user_id 
            AND LOWER(TRIM(screen_log_name)) = LOWER(:screen_log_name)
        """)
        
        result = db.execute(query, {
            "user_id": int(user_id), 
            "screen_log_name": str(screen_log_name).strip()
        }).fetchone()
        
        if result:
            return {
                "total_time_sec": int(result[0]) if result[0] else 0,
                "total_sessions": int(result[1]) if result[1] else 0,
                "last_activity": result[2].isoformat() if result[2] else None
            }
    except Exception as e:
        print(f"Screen time query error: {e}")
    
    return {"total_time_sec": 0, "total_sessions": 0, "last_activity": None}

def get_affirmations_content(db: Session, user_id: int):
    """Get affirmations content"""
    try:
        query = text("""
            SELECT 
                user_affirm_content,
                user_affirm_like_or_dislike,
                user_affirm_created_at,
                user_affirm_updated_at
            FROM public.user_affirmation_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_affirm_content IS NOT NULL 
            AND TRIM(user_affirm_content) != ''
            ORDER BY user_affirm_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False
            
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        return content_items
        
    except Exception as e:
        print(f"Affirmations content query error: {e}")
        return []

def get_gratitude_content(db: Session, user_id: int):
    """Get gratitude content using correct column names"""
    try:
        query = text("""
            SELECT 
                user_gratit_content,
                user_gratit_like_or_dislike,
                user_gratit_created_at,
                user_gratit_updated_at
            FROM public.user_gratitude_subcategories
            WHERE ilo_user_id = :user_id
            AND user_gratit_content IS NOT NULL
            AND TRIM(user_gratit_content) != ''
            ORDER BY user_gratit_created_at DESC
            LIMIT 50
        """)

        results = db.execute(query, {"user_id": int(user_id)}).fetchall()

        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False

            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })

        print(f"Found {len(content_items)} gratitude items for user {user_id}")
        return content_items

    except Exception as e:
        print(f"Gratitude content query error: {e}")
        return []
        

def get_manifestation_content(db: Session, user_id: int):
    """Get manifestation content - THIS WILL SHOW DATA FOR USER49"""
    try:
        query = text("""
            SELECT 
                user_manifes_content,
                user_manifes_like_or_dislike,
                user_manifes_created_at,
                user_manifes_updated_at
            FROM public.user_manifestation_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_manifes_content IS NOT NULL 
            AND TRIM(user_manifes_content) != ''
            ORDER BY user_manifes_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False
            
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        print(f"Found {len(content_items)} manifestation items for user {user_id}")
        return content_items
        
    except Exception as e:
        print(f"Manifestation content query error: {e}")
        return []

def get_breathing_content(db: Session, user_id: int):
    """Get breathing content - WILL SHOW DATA FROM user_breathing_subcategories"""
    try:
        query = text("""
            SELECT 
                user_breath_name_freq,
                user_breath_like_or_dislike,
                user_breath_created_at,
                user_breath_updated_at
            FROM public.user_breathing_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_breath_name_freq IS NOT NULL 
            AND TRIM(user_breath_name_freq) != ''
            ORDER BY user_breath_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False
            
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        print(f"Found {len(content_items)} breathing items for user {user_id}")
        return content_items
        
    except Exception as e:
        print(f"Breathing content query error: {e}")
        return []

def get_frequency_content(db: Session, user_id: int):
    """Get frequency content - WILL SHOW DATA FROM user_frequency_subcategories"""
    try:
        query = text("""
            SELECT 
                user_freq_name,
                user_freq_like_or_dislike,
                user_freq_created_at,
                user_freq_updated_at
            FROM public.user_frequency_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_freq_name IS NOT NULL 
            AND TRIM(user_freq_name) != ''
            ORDER BY user_freq_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False
            
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        print(f"Found {len(content_items)} frequency items for user {user_id}")
        return content_items
        
    except Exception as e:
        print(f"Frequency content query error: {e}")
        return []

def get_journaling_content(db: Session, user_id: int):
    """Get journaling content - Simple content + question, no likes/dislikes"""
    try:
        query = text("""
            SELECT 
                user_journ_content,
                user_journ_question,
                user_journ_created_at,
                user_journ_updated_at
            FROM public.user_journaling_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_journ_content IS NOT NULL 
            AND TRIM(user_journ_content) != ''
            ORDER BY user_journ_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "question": str(row[1]).strip() if row[1] else "",
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        print(f"Found {len(content_items)} journaling items for user {user_id}")
        return content_items
        
    except Exception as e:
        print(f"Journaling content query error: {e}")
        return []
    

def get_meditation_content(db: Session, user_id: int):
    """Get meditation content - WILL SHOW DATA FROM user_meditation_subcategories"""
    try:
        query = text("""
            SELECT 
                user_medit_content,
                user_medit_like_or_dislike,
                user_medit_created_at,
                user_medit_updated_at
            FROM public.user_meditation_subcategories
            WHERE ilo_user_id = :user_id 
            AND user_medit_content IS NOT NULL 
            AND TRIM(user_medit_content) != ''
            ORDER BY user_medit_created_at DESC
            LIMIT 50
        """)
        
        results = db.execute(query, {"user_id": int(user_id)}).fetchall()
        
        content_items = []
        for row in results:
            liked = None
            if row[1] is not None:
                like_value = str(row[1]).lower().strip()
                if like_value in ['1', 'true', 'like', 'liked', 'yes']:
                    liked = True
                elif like_value in ['0', 'false', 'dislike', 'disliked', 'no']:
                    liked = False
            
            content_items.append({
                "content": str(row[0]).strip() if row[0] else "",
                "liked": liked,
                "created_at": row[2].isoformat() if row[2] else None,
                "updated_at": row[3].isoformat() if row[3] else None
            })
        
        print(f"Found {len(content_items)} meditation items for user {user_id}")
        return content_items
        
    except Exception as e:
        print(f"Meditation content query error: {e}")
        return []

def get_engagement_stats(content_items):
    """Calculate engagement statistics from content items"""
    likes = sum(1 for item in content_items if item.get("liked") is True)
    dislikes = sum(1 for item in content_items if item.get("liked") is False)
    
    return {
        "likes": likes,
        "dislikes": dislikes,
        "total_interactions": likes + dislikes
    }

@category_dashboard_router.get("/api/category-details/{category}/{user_id}")
async def get_category_details(
    category: str,
    user_id: int,
    start_date: date = Query(None),
    end_date: date = Query(None),
    db: Session = Depends(get_db)
):
    try:
        print(f"Getting category details for {category}/{user_id}")
        
        # Get user basic info
        user_info = get_user_basic_info(db, user_id)
        print(f"User info: {user_info}")
        
        # Get screen time data
        screen_data = get_screen_time_data(db, user_id, category)
        print(f"Screen data: {screen_data}")
        
        # Get content data based on category - NOW SUPPORTS ALL CATEGORIES
        category_lower = category.lower()
        if category_lower == "affirmations":
            content_items = get_affirmations_content(db, user_id)
        elif category_lower == "gratitude":
            content_items = get_gratitude_content(db, user_id)
        elif category_lower in ["manifestation", "manifestations"]:
            content_items = get_manifestation_content(db, user_id)
        elif category_lower == "breathing":
            content_items = get_breathing_content(db, user_id)
        elif category_lower == "frequency":
            content_items = get_frequency_content(db, user_id)
        elif category_lower == "journaling":
            content_items = get_journaling_content(db, user_id)
        elif category_lower in ["meditation", "meditations"]:
            content_items = get_meditation_content(db, user_id)
        elif category_lower == "conversations":
            content_items = get_conversations_content(db, user_id)
        else:
            content_items = []
        
        print(f"Found {len(content_items)} content items for {category}")
        
        # Calculate engagement stats
        engagement_stats = get_engagement_stats(content_items)
        
        return {
            "success": True,
            "category": category,
            "user_id": user_id,
            "user": user_info,
            "total_time_sec": screen_data["total_time_sec"],
            "total_sessions": screen_data["total_sessions"], 
            "last_activity": screen_data["last_activity"],
            "content_items": content_items,
            "engagement_stats": engagement_stats,
            "summary": {
                "content_count": len(content_items),
                "avg_session_time": (
                    screen_data["total_time_sec"] // screen_data["total_sessions"] 
                    if screen_data["total_sessions"] > 0 else 0
                ),
                "engagement_rate": (
                    (engagement_stats["total_interactions"] / len(content_items) * 100) 
                    if content_items else 0
                )
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in /api/category-details/{category}/{user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

def get_conversations_content(db: Session, user_id: int):
    try:
        query = text("""
            SELECT COUNT(DISTINCT conversation_id)
            FROM public.ilo_conversation_history 
            WHERE ilo_user_id = :user_id
            AND ilo_conv_role = 'user'
        """)
        
        result = db.execute(query, {"user_id": int(user_id)}).scalar()
        unique_conversations = int(result) if result else 0
        
        return [{"conversation_count": unique_conversations}]
        
    except Exception as e:
        print(f"ERROR: {e}")
        return [{"conversation_count": 0}]


@category_dashboard_router.get("/api/categories")
async def get_available_categories():
    """Get list of available categories"""
    return {
        "success": True,
        "categories": ["affirmations", "gratitude", "manifestation", "breathing", "frequency", "journaling", "meditation", "conversations"],
        "note": "All categories now have full content support from database tables"
    }

