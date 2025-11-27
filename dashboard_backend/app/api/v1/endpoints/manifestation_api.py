# /app/api/v1/endpoints/manifestation_api.py
# Complete manifestation API with role-based access control (following affirmation pattern)

from fastapi import Depends, Query, APIRouter, HTTPException, Header
from sqlalchemy.orm import Session
from models.manifestation_model import ManifestationCategory, ManifestationSubcategory
from schemas.manifestation_schema import SubcategoryCreate, SubcategoryUpdate
from sqlalchemy import text 
from datetime import timedelta, date
from core.database import get_db
import logging
from utils.auth_utils import get_current_user_and_role, require_admin_role

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Routing
manifestation_router = APIRouter()

# ✅ NEW: Get manifestation categories (same pattern as affirmations)
@manifestation_router.get("/manifestation-categories")
def get_manifestation_categories(db: Session = Depends(get_db)):
    categories = db.query(ManifestationCategory).all()
    return {"categories": [{"id": category.manifes_ctgr_id, "name": category.manifes_ctgr_name} for category in categories]}

# ✅ NEW: Get manifestation subcategories (same pattern as affirmations)
@manifestation_router.get("/manifestation-categories/{category_id}/subcategories")
def get_manifestation_subcategories(category_id: int, db: Session = Depends(get_db)):
    category = db.query(ManifestationCategory).filter(ManifestationCategory.manifes_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Manifestation category not found")
    
    subcategories = db.query(ManifestationSubcategory).filter(ManifestationSubcategory.manifes_ctgr_id == category_id).all()
    
    return {
        "subcategories": [
            {
                "id": sub.manifes_sub_id,
                "category_id": sub.manifes_ctgr_id,
                "content": sub.manifes_sub_content,
                "background": sub.manifes_sub_background,
                "created_by": sub.manifes_sub_created_by,
                "created_at": sub.manifes_sub_created_at,
                "updated_at": sub.manifes_sub_updated_at
            }
            for sub in subcategories
        ]
    }

# ✅ NEW: CREATE - Only admin/superadmin can create manifestation content
@manifestation_router.post("/manifestation-categories/{category_id}/subcategories")
def create_manifestation_subcategory(
    category_id: int,
    subcategory: SubcategoryCreate,
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Creating manifestation subcategory with username: {username}, role: {role}")

    category = (
        db.query(ManifestationCategory)
        .filter(ManifestationCategory.manifes_ctgr_id == category_id)
        .first()
    )
    if not category:
        raise HTTPException(status_code=404, detail="Manifestation category not found")

    # Create new subcategory
    new_subcategory = ManifestationSubcategory(
        manifes_ctgr_id=category_id,
        manifes_sub_content=subcategory.content,
        manifes_sub_background=getattr(subcategory, "background", None),
        manifes_sub_created_by=username,
    )

    db.add(new_subcategory)
    db.commit()
    db.refresh(new_subcategory)

    logger.info(f"✅ Successfully created manifestation subcategory with username: {username}")

    return {
        "message": f"Manifestation subcategory created successfully by {username} ({role})",
        "subcategory": {
            "id": new_subcategory.manifes_sub_id,
            "category_id": new_subcategory.manifes_ctgr_id,
            "content": new_subcategory.manifes_sub_content,
            "background": new_subcategory.manifes_sub_background,
            "created_by": new_subcategory.manifes_sub_created_by,
            "created_at": new_subcategory.manifes_sub_created_at,
            "updated_at": new_subcategory.manifes_sub_updated_at,
        },
    }

# ✅ NEW: UPDATE - Only admin/superadmin can edit manifestation content
@manifestation_router.put("/manifestation-categories/{category_id}/subcategories/{subcategory_id}")
def update_manifestation_subcategory(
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
    
    logger.info(f"🎯 Updating manifestation subcategory with username: {username}, role: {role}")
    
    category = db.query(ManifestationCategory).filter(ManifestationCategory.manifes_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Manifestation category not found")
    
    subcategory = db.query(ManifestationSubcategory).filter(
        ManifestationSubcategory.manifes_sub_id == subcategory_id,
        ManifestationSubcategory.manifes_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Manifestation subcategory not found")
    
    update_data = subcategory_update.model_dump(exclude_unset=True)
    
    if "content" in update_data:
        subcategory.manifes_sub_content = update_data["content"]
    if "background" in update_data:
        subcategory.manifes_sub_background = update_data["background"]
    
    db.commit()
    db.refresh(subcategory)
    
    return {
        "message": f"Manifestation subcategory updated successfully by {username} ({role})",
        "subcategory": {
            "id": subcategory.manifes_sub_id,
            "category_id": subcategory.manifes_ctgr_id,
            "content": subcategory.manifes_sub_content,
            "background": subcategory.manifes_sub_background,
            "created_by": subcategory.manifes_sub_created_by,
            "created_at": subcategory.manifes_sub_created_at,
            "updated_at": subcategory.manifes_sub_updated_at
        }
    }

# ✅ NEW: DELETE - Only admin/superadmin can delete manifestation content
@manifestation_router.delete("/manifestation-categories/{category_id}/subcategories/{subcategory_id}")
def delete_manifestation_subcategory(
    category_id: int, 
    subcategory_id: int, 
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Deleting manifestation subcategory with username: {username}, role: {role}")
    
    category = db.query(ManifestationCategory).filter(ManifestationCategory.manifes_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Manifestation category not found")
    
    subcategory = db.query(ManifestationSubcategory).filter(
        ManifestationSubcategory.manifes_sub_id == subcategory_id,
        ManifestationSubcategory.manifes_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Manifestation subcategory not found")
    
    deleted_content = subcategory.manifes_sub_content
    db.delete(subcategory)
    db.commit()
    
    return {"message": f"Manifestation subcategory '{deleted_content}' deleted successfully by {username} ({role})"}

# ✅ Existing analytics endpoints (keeping your original logic)
@manifestation_router.get("/manifestations")
def get_manifestations(
    day: date = Query(default=date.today()),
    db: Session = Depends(get_db)
):
    """
    Get manifestations for today by default with change difference.
    """
    # Today's data
    today_rows = db.execute(text("""
        SELECT ilo_user_id, user_manifes_created_at
        FROM public.user_manifestation_subcategories
        WHERE CAST(user_manifes_created_at AS DATE) = :day
    """), {"day": day}).fetchall()

    today_total = len(today_rows)
    today_unique_users = len(set([r.ilo_user_id for r in today_rows]))

    # Yesterday's data for comparison
    yesterday = day - timedelta(days=1)
    yesterday_rows = db.execute(text("""
        SELECT ilo_user_id, user_manifes_created_at
        FROM public.user_manifestation_subcategories
        WHERE CAST(user_manifes_created_at AS DATE) = :day
    """), {"day": yesterday}).fetchall()

    yesterday_total = len(yesterday_rows)
    change_difference = today_total - yesterday_total

    return {
        "date": str(day),
        "total_manifestations": today_total,
        "unique_users": today_unique_users,
        "change_difference": change_difference
    }

@manifestation_router.get("/manifestations/range")
def get_manifestations_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db)
):
    """
    Get manifestations count & unique users between a date range.
    """
    rows = db.execute(text("""
        SELECT ilo_user_id, user_manifes_created_at
        FROM public.user_manifestation_subcategories
        WHERE CAST(user_manifes_created_at AS DATE) BETWEEN :start_date AND :end_date
    """), {"start_date": start_date, "end_date": end_date}).fetchall()

    total_manifestations = len(rows)
    unique_users = len(set([r.ilo_user_id for r in rows]))

    return {
        "start_date": str(start_date),
        "end_date": str(end_date),
        "total_manifestations": total_manifestations,
        "unique_users": unique_users
    }

# Add these endpoints to your manifestation API router

@manifestation_router.get("/manifestation/users/by-date")
def get_manifestation_users_by_date(day: str, db: Session = Depends(get_db)):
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
                m.ilo_user_id,
                MIN(m.user_manifes_created_at) AS first_manifes_created_at
            FROM user_manifestation_subcategories m
            JOIN ilo_register r 
                ON r.ilo_user_id = m.ilo_user_id
            WHERE DATE(m.user_manifes_created_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                m.ilo_user_id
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
            "created_at": row.first_manifes_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }


@manifestation_router.get("/manifestation/users/by-range")
def get_manifestation_users_by_range(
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
                m.ilo_user_id,
                MIN(m.user_manifes_created_at) AS first_manifes_created_at,
                COUNT(m.user_manifes_id) AS manifestation_count
            FROM user_manifestation_subcategories m
            JOIN ilo_register r 
                ON r.ilo_user_id = m.ilo_user_id
            WHERE DATE(m.user_manifes_created_at) BETWEEN :start_date AND :end_date
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                m.ilo_user_id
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
            "created_at": row.first_manifes_created_at,
            "manifestation_count": row.manifestation_count
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }