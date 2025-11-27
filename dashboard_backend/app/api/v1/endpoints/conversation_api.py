from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import text 
from datetime import timedelta, date
from core.database import get_db, engine, Base

# Create tables (only once, or use migrations)
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
conversation_router = APIRouter()

# =========================
# Conversations Endpoints (WITH CHANGE DIFFERENCE)
# =========================
@conversation_router.get("/conversations")
def get_conversations(
    day: str = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    """
    Daily conversation stats:
    - total conversation records (not unique)
    - total sessions (DISTINCT ilo_conv_id)
    - change_difference (vs yesterday)
    """
    # Today result
    today = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_conversations,
                COUNT(DISTINCT ilo_conv_id) AS total_sessions,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.ilo_conversation_history
            WHERE DATE(ilo_conv_created_at) = :day
        """),
        {"day": day}
    ).fetchone()

    # Yesterday result
    from datetime import datetime, timedelta
    d = datetime.strptime(day, "%Y-%m-%d").date()
    yesterday = (d - timedelta(days=1)).strftime("%Y-%m-%d")

    yesterday_res = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_conversations,
                COUNT(DISTINCT ilo_conv_id) AS total_sessions,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.ilo_conversation_history
            WHERE DATE(ilo_conv_created_at) = :day
        """),
        {"day": yesterday}
    ).fetchone()

    # Calculate change difference for total conversations
    change_difference = today.total_conversations - yesterday_res.total_conversations

    return {
        "total_conversations": today.total_conversations,
        "total_sessions": today.total_sessions,
        "unique_users": today.unique_users,
        "date": day,
        "change_difference": change_difference
    }

@conversation_router.get("/conversations/range")
def get_conversations_range(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    """
    Conversation stats for a range:
    - total sessions (DISTINCT ilo_conv_id)
    - unique users
    """
    result = db.execute(
        text("""
            SELECT 
                COUNT(DISTINCT ilo_conv_id) AS total_sessions,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.ilo_conversation_history
            WHERE DATE(ilo_conv_created_at) 
                  BETWEEN :start_date AND :end_date
        """),
        {"start_date": start_date, "end_date": end_date}
    ).fetchone()

    return {
        "total_sessions": result.total_sessions,
        "unique_users": result.unique_users,
        "start_date": start_date,
        "end_date": end_date
    }

# Add these endpoints to your conversation API router

@conversation_router.get("/conversations/users/by-date")
def get_conversation_users_by_date(day: str, db: Session = Depends(get_db)):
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
                c.ilo_user_id,
                MIN(c.ilo_conv_created_at) AS first_conv_created_at
            FROM ilo_conversation_history c
            JOIN ilo_register r 
                ON r.ilo_user_id = c.ilo_user_id
            WHERE DATE(c.ilo_conv_created_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                c.ilo_user_id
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
            "created_at": row.first_conv_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }


@conversation_router.get("/conversations/users/by-range")
def get_conversation_users_by_range(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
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
                c.ilo_user_id,
                MIN(c.ilo_conv_created_at) AS first_conv_created_at,
                COUNT(c.ilo_conv_id) AS conversation_count
            FROM ilo_conversation_history c
            JOIN ilo_register r 
                ON r.ilo_user_id = c.ilo_user_id
            WHERE DATE(c.ilo_conv_created_at) BETWEEN :start_date AND :end_date
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                c.ilo_user_id
        """),
        {"start_date": start_date, "end_date": end_date}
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
            "created_at": row.first_conv_created_at,
            "conversation_count": row.conversation_count
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }