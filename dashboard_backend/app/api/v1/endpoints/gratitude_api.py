# /app/api/v1/endpoints/gratitude_api.py
# Complete gratitude API with role-based access control (following affirmation pattern)

from fastapi import Depends, Query, APIRouter, HTTPException, Header
from sqlalchemy.orm import Session
from models.gratitude_model import GratitudeCategory, GratitudeSubcategory
from schemas.gratitude_schema import SubcategoryCreate, SubcategoryUpdate
from sqlalchemy import text 
from datetime import timedelta, date
from core.database import get_db
from utils.auth_utils import get_current_user_and_role, require_admin_role
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Routing
gratitude_router = APIRouter()


# ✅ NEW: Get gratitude categories (same pattern as affirmations)
@gratitude_router.get("/gratitude-categories")
def get_gratitude_categories(db: Session = Depends(get_db)):
    categories = db.query(GratitudeCategory).all()
    return {"categories": [{"id": category.gratit_ctgr_id, "name": category.gratit_ctgr_name} for category in categories]}

# ✅ NEW: Get gratitude subcategories (same pattern as affirmations)
@gratitude_router.get("/gratitude-categories/{category_id}/subcategories")
def get_gratitude_subcategories(category_id: int, db: Session = Depends(get_db)):
    category = db.query(GratitudeCategory).filter(GratitudeCategory.gratit_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Gratitude category not found")
    
    subcategories = db.query(GratitudeSubcategory).filter(GratitudeSubcategory.gratit_ctgr_id == category_id).all()
    
    return {
        "subcategories": [
            {
                "id": sub.gratit_sub_id,
                "category_id": sub.gratit_ctgr_id,
                "content": sub.gratit_sub_content,
                "background": sub.gratit_sub_background,
                "created_by": sub.gratit_sub_created_by,
                "created_at": sub.gratit_sub_created_at,
                "updated_at": sub.gratit_sub_updated_at
            }
            for sub in subcategories
        ]
    }

# ✅ NEW: CREATE - Only admin/superadmin can create gratitude content
@gratitude_router.post("/gratitude-categories/{category_id}/subcategories")
def create_gratitude_subcategory(
    category_id: int,
    subcategory: SubcategoryCreate,
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Creating gratitude subcategory with username: {username}, role: {role}")

    category = (
        db.query(GratitudeCategory)
        .filter(GratitudeCategory.gratit_ctgr_id == category_id)
        .first()
    )
    if not category:
        raise HTTPException(status_code=404, detail="Gratitude category not found")

    # Create new subcategory
    new_subcategory = GratitudeSubcategory(
        gratit_ctgr_id=category_id,
        gratit_sub_content=subcategory.content,
        gratit_sub_background=getattr(subcategory, "background", None),
        gratit_sub_created_by=username,
    )

    db.add(new_subcategory)
    db.commit()
    db.refresh(new_subcategory)

    logger.info(f"✅ Successfully created gratitude subcategory with username: {username}")

    return {
        "message": f"Gratitude subcategory created successfully by {username} ({role})",
        "subcategory": {
            "id": new_subcategory.gratit_sub_id,
            "category_id": new_subcategory.gratit_ctgr_id,
            "content": new_subcategory.gratit_sub_content,
            "background": new_subcategory.gratit_sub_background,
            "created_by": new_subcategory.gratit_sub_created_by,
            "created_at": new_subcategory.gratit_sub_created_at,
            "updated_at": new_subcategory.gratit_sub_updated_at,
        },
    }

# ✅ NEW: UPDATE - Only admin/superadmin can edit gratitude content
@gratitude_router.put("/gratitude-categories/{category_id}/subcategories/{subcategory_id}")
def update_gratitude_subcategory(
    category_id: int, 
    subcategory_id: int, 
    subcategory_update: SubcategoryUpdate, 
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Updating gratitude subcategory with username: {username}, role: {role}")
    
    category = db.query(GratitudeCategory).filter(GratitudeCategory.gratit_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Gratitude category not found")
    
    subcategory = db.query(GratitudeSubcategory).filter(
        GratitudeSubcategory.gratit_sub_id == subcategory_id,
        GratitudeSubcategory.gratit_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Gratitude subcategory not found")
    
    update_data = subcategory_update.model_dump(exclude_unset=True)
    
    if "content" in update_data:
        subcategory.gratit_sub_content = update_data["content"]
    if "background" in update_data:
        subcategory.gratit_sub_background = update_data["background"]
    
    db.commit()
    db.refresh(subcategory)
    
    return {
        "message": f"Gratitude subcategory updated successfully by {username} ({role})",
        "subcategory": {
            "id": subcategory.gratit_sub_id,
            "category_id": subcategory.gratit_ctgr_id,
            "content": subcategory.gratit_sub_content,
            "background": subcategory.gratit_sub_background,
            "created_by": subcategory.gratit_sub_created_by,
            "created_at": subcategory.gratit_sub_created_at,
            "updated_at": subcategory.gratit_sub_updated_at
        }
    }

# ✅ NEW: DELETE - Only admin/superadmin can delete gratitude content
@gratitude_router.delete("/gratitude-categories/{category_id}/subcategories/{subcategory_id}")
def delete_gratitude_subcategory(
    category_id: int, 
    subcategory_id: int, 
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Deleting gratitude subcategory with username: {username}, role: {role}")
    
    category = db.query(GratitudeCategory).filter(GratitudeCategory.gratit_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Gratitude category not found")
    
    subcategory = db.query(GratitudeSubcategory).filter(
        GratitudeSubcategory.gratit_sub_id == subcategory_id,
        GratitudeSubcategory.gratit_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Gratitude subcategory not found")
    
    deleted_content = subcategory.gratit_sub_content
    db.delete(subcategory)
    db.commit()
    
    return {"message": f"Gratitude subcategory '{deleted_content}' deleted successfully by {username} ({role})"}

# ✅ Existing analytics endpoints (keeping your original logic with likes/dislikes)
@gratitude_router.get("/gratitude")
def get_gratitude(
    day: date = Query(default=date.today()), 
    db: Session = Depends(get_db)
):
    # Get today's data
    today_rows = db.execute(
        text("""
            SELECT ilo_user_id, user_gratit_created_at, user_gratit_like_or_dislike
            FROM user_gratitude_subcategories
            WHERE CAST(user_gratit_created_at AS DATE) = :day
        """),
        {"day": day}
    ).fetchall()

    today_total = len(today_rows)
    today_unique_users = len(set([r[0] for r in today_rows if r[0] is not None]))
    likes = sum(1 for r in today_rows if r[2] == 1)
    dislikes = sum(1 for r in today_rows if r[2] == 0)

    # Get yesterday's data for comparison
    yesterday = day - timedelta(days=1)
    yesterday_rows = db.execute(
        text("""
            SELECT ilo_user_id, user_gratit_created_at, user_gratit_like_or_dislike
            FROM user_gratitude_subcategories
            WHERE CAST(user_gratit_created_at AS DATE) = :day
        """),
        {"day": yesterday}
    ).fetchall()

    yesterday_total = len(yesterday_rows)
    change_difference = today_total - yesterday_total

    return {
        "date": str(day),
        "total": today_total,
        "unique_users": today_unique_users,
        "likes": likes,
        "dislikes": dislikes,
        "change_difference": change_difference
    }

@gratitude_router.get("/gratitude/range")
def get_gratitude_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db)
):
    rows = db.execute(
        text("""
            SELECT ilo_user_id, user_gratit_created_at, user_gratit_like_or_dislike
            FROM user_gratitude_subcategories
            WHERE CAST(user_gratit_created_at AS DATE) BETWEEN :start_date AND :end_date
        """),
        {"start_date": start_date, "end_date": end_date}
    ).fetchall()

    total = len(rows)
    unique_users = len(set([r[0] for r in rows if r[0] is not None]))
    likes = sum(1 for r in rows if r[2] == 1)
    dislikes = sum(1 for r in rows if r[2] == 0)

    return {
        "start_date": str(start_date),
        "end_date": str(end_date),
        "total": total,
        "unique_users": unique_users,
        "likes": likes,
        "dislikes": dislikes
    }

# Add these endpoints to your gratitude API router

@gratitude_router.get("/gratitude/users/by-date")
def get_gratitude_users_by_date(day: str, db: Session = Depends(get_db)):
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
                g.ilo_user_id,
                MIN(g.user_gratit_created_at) AS first_gratit_created_at
            FROM user_gratitude_subcategories g
            JOIN ilo_register r 
                ON r.ilo_user_id = g.ilo_user_id
            WHERE DATE(g.user_gratit_created_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                g.ilo_user_id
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
            "created_at": row.first_gratit_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }


@gratitude_router.get("/gratitude/users/by-range")
def get_gratitude_users_by_range(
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
                g.ilo_user_id,
                MIN(g.user_gratit_created_at) AS first_gratit_created_at,
                COUNT(g.user_gratit_id) AS gratitude_count
            FROM user_gratitude_subcategories g
            JOIN ilo_register r 
                ON r.ilo_user_id = g.ilo_user_id
            WHERE DATE(g.user_gratit_created_at) BETWEEN :start_date AND :end_date
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                g.ilo_user_id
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
            "created_at": row.first_gratit_created_at,
            "gratitude_count": row.gratitude_count
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }