from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import text 
from datetime import timedelta, date
from core.database import get_db, engine, Base

# Create tables (only once, or use migrations)
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
journaling_router = APIRouter()
# =========================
# Journaling Endpoints (WITH CHANGE DIFFERENCE)
# =========================
@journaling_router.get("/journaling")
def get_journaling(day: str, db: Session = Depends(get_db)):
    # Today's data
    today_result = db.execute(text("""
        SELECT 
            COUNT(*) AS total_entries,
            COUNT(DISTINCT ilo_user_id) AS unique_users
        FROM public.user_journaling_subcategories
        WHERE DATE(user_journ_created_at) = :day
    """), {"day": day}).fetchone()

    # Yesterday's data (convert string to date and subtract 1 day)
    from datetime import datetime
    day_obj = datetime.strptime(day, '%Y-%m-%d').date()
    yesterday = day_obj - timedelta(days=1)
    yesterday_str = yesterday.strftime('%Y-%m-%d')
    
    yesterday_result = db.execute(text("""
        SELECT 
            COUNT(*) AS total_entries,
            COUNT(DISTINCT ilo_user_id) AS unique_users
        FROM public.user_journaling_subcategories
        WHERE DATE(user_journ_created_at) = :day
    """), {"day": yesterday_str}).fetchone()

    change_difference = today_result.total_entries - yesterday_result.total_entries

    return {
        "total_entries": today_result.total_entries, 
        "unique_users": today_result.unique_users,
        "change_difference": change_difference
    }


@journaling_router.get("/journaling/range")
def get_journaling_range(start_date: str, end_date: str, db: Session = Depends(get_db)):
    result = db.execute(text("""
        SELECT 
            COUNT(*) AS total_entries,
            COUNT(DISTINCT ilo_user_id) AS unique_users
        FROM public.user_journaling_subcategories
        WHERE user_journ_created_at BETWEEN :start_date AND :end_date
    """), {"start_date": start_date, "end_date": end_date}).fetchone()
    return {"total_entries": result.total_entries, "unique_users": result.unique_users}


@journaling_router.get("/journaling/users/by-date")
def get_journaling_users_by_date(day: str, db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT DISTINCT
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                j.ilo_user_id,
                MIN(j.user_journ_created_at) AS first_journ_created_at
            FROM user_journaling_subcategories j
            JOIN ilo_register r 
                ON r.ilo_user_id = j.ilo_user_id
            WHERE DATE(j.user_journ_created_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                j.ilo_user_id
        """),
        {"day": day}
    ).fetchall()

    users = [
        {
            "first_name": row.reg_fname,
            "last_name": row.reg_lname,
            "email": row.reg_email,
            "mobile": row.reg_mobile,
            "country": row.reg_country_code,
            "age": row.reg_age,
            "gender": row.reg_gender,
            "ilo_user_id": row.ilo_user_id,
            "created_at": row.first_journ_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }