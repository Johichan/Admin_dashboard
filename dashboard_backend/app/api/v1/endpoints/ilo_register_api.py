from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from models.ilo_register_model import IloRegister
from sqlalchemy import cast, Date, func
from datetime import timedelta, date
from core.database import get_db

import phonenumbers
from phonenumbers.phonenumberutil import region_code_for_country_code
from babel import Locale


# =========================
# Helper: Convert Calling Code → Country Name (Dynamic)
# =========================

def get_country_name_from_calling_code(code: str):
    """
    Converts calling code like '91' → 'India'
    using phonenumbers + babel (dynamic, no hardcoding)
    """
    try:
        code_int = int(code)
        iso = region_code_for_country_code(code_int)

        if not iso:
            return code  # fallback if not found

        # Convert ISO to full country name (English)
        return Locale("en").territories.get(iso, code)

    except:
        return code  # fallback


# =========================
# Routes
# =========================

ilo_register_router = APIRouter()


# 🔹 Daily Registrations
@ilo_register_router.get("/registrations")
def get_registrations(
    day: date = Query(default=date.today()),
    db: Session = Depends(get_db)
):
    today_rows = (
        db.query(IloRegister)
        .filter(cast(IloRegister.reg_created_at, Date) == day)
        .all()
    )
    today_count = len(today_rows)

    yesterday = day - timedelta(days=1)
    yesterday_rows = (
        db.query(IloRegister)
        .filter(cast(IloRegister.reg_created_at, Date) == yesterday)
        .all()
    )
    yesterday_count = len(yesterday_rows)

    change_difference = today_count - yesterday_count

    return {
        "date": str(day),
        "count": today_count,
        "change_difference": change_difference,
        "users": [r.ilo_user_id for r in today_rows]
    }


# 🔹 Range Registrations
@ilo_register_router.get("/registrations/range")
def get_registrations_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db)
):
    count = (
        db.query(func.count(IloRegister.ilo_user_id))
        .filter(cast(IloRegister.reg_created_at, Date) >= start_date)
        .filter(cast(IloRegister.reg_created_at, Date) <= end_date)
        .scalar()
    )

    return {"start_date": str(start_date), "end_date": str(end_date), "count": count}


# 🔹 Detailed Registrations (daily or range)
@ilo_register_router.get("/user-registrations-detail")
def get_user_registrations_detail(
    day: date = Query(default=date.today()),
    mode: str = Query(default="daily"),
    start_date: date = Query(default=None),
    end_date: date = Query(default=None),
    db: Session = Depends(get_db)
):
    try:
        query = db.query(IloRegister)

        if mode == "daily":
            query = query.filter(cast(IloRegister.reg_created_at, Date) == day)

        elif mode == "range" and start_date and end_date:
            query = query.filter(cast(IloRegister.reg_created_at, Date) >= start_date)
            query = query.filter(cast(IloRegister.reg_created_at, Date) <= end_date)

        users = query.order_by(IloRegister.reg_created_at.desc()).all()

        users_data = []
        for user in users:
            country_name = get_country_name_from_calling_code(user.reg_country_code)

            user_dict = {
                "ilo_user_id": user.ilo_user_id,
                "reg_fname": user.reg_fname,
                "reg_lname": user.reg_lname,
                "reg_age": user.reg_age,
                "reg_gender": user.reg_gender,
                "reg_country_code": user.reg_country_code,
                "reg_country": country_name,  # NEW FIELD
                "reg_mobile": user.reg_mobile,
                "reg_email": user.reg_email,
                "reg_created_at": user.reg_created_at.isoformat() if user.reg_created_at else None,
                "reg_dob": user.reg_dob.isoformat() if user.reg_dob else None,
                "reg_verify": user.reg_verify,
                "reg_is_otp_verified": user.reg_is_otp_verified,
                "reg_email_verify": user.reg_email_verify,
                "reg_type": user.reg_type
            }
            users_data.append(user_dict)

        return {
            "success": True,
            "total_users": len(users_data),
            "filter_mode": mode,
            "filter_date": str(day) if mode == "daily" else None,
            "filter_start_date": str(start_date) if mode == "range" else None,
            "filter_end_date": str(end_date) if mode == "range" else None,
            "users": users_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch user details: {str(e)}")


# 🔹 Get user by ID
@ilo_register_router.get("/user-registrations-detail/{user_id}")
def get_user_registration_by_id(
    user_id: str,
    db: Session = Depends(get_db)
):
    try:
        user = (
            db.query(IloRegister)
            .filter(IloRegister.ilo_user_id == user_id)
            .first()
        )

        if not user:
            raise HTTPException(status_code=404, detail=f"User with ID {user_id} not found")

        country_name = get_country_name_from_calling_code(user.reg_country_code)

        user_data = {
            "ilo_user_id": user.ilo_user_id,
            "reg_fname": user.reg_fname,
            "reg_lname": user.reg_lname,
            "reg_age": user.reg_age,
            "reg_gender": user.reg_gender,
            "reg_country_code": user.reg_country_code,
            "reg_country": country_name,
            "reg_mobile": user.reg_mobile,
            "reg_email": user.reg_email,
            "reg_created_at": user.reg_created_at.isoformat() if user.reg_created_at else None,
            "reg_dob": user.reg_dob.isoformat() if user.reg_dob else None,
            "reg_verify": user.reg_verify,
            "reg_is_otp_verified": user.reg_is_otp_verified,
            "reg_email_verify": user.reg_email_verify,
            "reg_type": user.reg_type
        }

        return {"success": True, "user": user_data}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch user details: {str(e)}")


# 🔹 Paginated Registrations
@ilo_register_router.get("/user-registrations-detail/paginated")
def get_user_registrations_paginated(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    try:
        offset = (page - 1) * limit

        total_count = db.query(func.count(IloRegister.reg_id)).scalar()

        users = (
            db.query(IloRegister)
            .order_by(IloRegister.reg_created_at.desc())
            .offset(offset)
            .limit(limit)
            .all()
        )

        users_data = []
        for user in users:
            country_name = get_country_name_from_calling_code(user.reg_country_code)

            user_dict = {
                "ilo_user_id": user.ilo_user_id,
                "reg_fname": user.reg_fname,
                "reg_lname": user.reg_lname,
                "reg_age": user.reg_age,
                "reg_gender": user.reg_gender,
                "reg_country_code": user.reg_country_code,
                "reg_country": country_name,
                "reg_mobile": user.reg_mobile,
                "reg_email": user.reg_email,
                "reg_created_at": user.reg_created_at.isoformat() if user.reg_created_at else None,
                "reg_dob": user.reg_dob.isoformat() if user.reg_dob else None,
                "reg_verify": user.reg_verify,
                "reg_is_otp_verified": user.reg_is_otp_verified,
                "reg_email_verify": user.reg_email_verify,
                "reg_type": user.reg_type
            }
            users_data.append(user_dict)

        total_pages = (total_count + limit - 1) // limit

        return {
            "success": True,
            "total_users": total_count,
            "total_pages": total_pages,
            "current_page": page,
            "users_per_page": limit,
            "users": users_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch user details: {str(e)}")
