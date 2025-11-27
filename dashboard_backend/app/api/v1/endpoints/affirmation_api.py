# /app/api/v1/endpoints/affirmation_api.py
# Enhanced version with role-based access control

from fastapi import Depends, Query, APIRouter, HTTPException, Header
from sqlalchemy.orm import Session
from models.affirmation_model import AffirmationCategory, AffirmationSubcategory
from models.user_model import User
from schemas.affirmation_schema import SubcategoryCreate, SubcategoryUpdate
from sqlalchemy import text 
from datetime import timedelta, date
from core.database import get_db
from core.config import JWT_SECRET_KEY, JWT_ALGORITHM
import jwt
import logging
from utils.auth_utils import get_current_user_and_role, require_admin_role

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Routing
affirmation_router = APIRouter()


# ✅ Get user info endpoint for frontend
@affirmation_router.get("/user-info")
def get_user_info(authorization: str = Header(None, alias="Authorization"), db: Session = Depends(get_db)):
    """
    Get current user information including role for frontend authorization
    """
    username, role = get_current_user_and_role(authorization, db)
    
    return {
        "username": username,
        "role": role,
        "can_create": role in ["admin", "superadmin"],
        "can_edit": role in ["admin", "superadmin"],
        "can_delete": role in ["admin", "superadmin"]
    }

# Test endpoint to debug JWT
@affirmation_router.get("/debug-auth")
def debug_auth(authorization: str = Header(None, alias="Authorization"), db: Session = Depends(get_db)):
    """
    Debug endpoint to test JWT token extraction
    """
    username, role = get_current_user_and_role(authorization, db)
    
    # Also decode the token to show full payload for debugging
    token_payload = None
    if authorization and authorization.startswith("Bearer "):
        try:
            token = authorization.split(" ")[1]
            token_payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        except:
            token_payload = "Failed to decode token"
    
    return {
        "extracted_username": username,
        "extracted_role": role,
        "authorization_header": authorization,
        "full_jwt_payload": token_payload,
        "has_admin_access": role in ["admin", "superadmin"]
    }

# Category endpoints (read-only, accessible by all users)
@affirmation_router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(AffirmationCategory).all()
    return {"categories": [{"id": category.affirm_ctgr_id, "name": category.affirm_ctgr_name} for category in categories]}

@affirmation_router.get("/categories/{category_id}/subcategories")
def get_subcategories(category_id: int, db: Session = Depends(get_db)):
    category = db.query(AffirmationCategory).filter(AffirmationCategory.affirm_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    subcategories = db.query(AffirmationSubcategory).filter(AffirmationSubcategory.affirm_ctgr_id == category_id).all()
    
    return {
        "subcategories": [
            {
                "id": sub.affirm_sub_id,
                "category_id": sub.affirm_ctgr_id,
                "content": sub.affirm_sub_content,
                "background": sub.affirm_sub_background,
                "created_by": sub.affirm_sub_created_by,
                "created_at": sub.affirm_sub_created_at,
                "updated_at": sub.affirm_sub_updated_at
            }
            for sub in subcategories
        ]
    }

# ✅ CREATE - Only admin/superadmin can create content
@affirmation_router.post("/categories/{category_id}/subcategories")
def create_subcategory(
    category_id: int,
    subcategory: SubcategoryCreate,
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Creating subcategory with username: {username}, role: {role}")

    category = (
        db.query(AffirmationCategory)
        .filter(AffirmationCategory.affirm_ctgr_id == category_id)
        .first()
    )
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    # Create new subcategory
    new_subcategory = AffirmationSubcategory(
        affirm_ctgr_id=category_id,
        affirm_sub_content=subcategory.content,
        affirm_sub_background=getattr(subcategory, "background", None),
        affirm_sub_created_by=username,
    )

    db.add(new_subcategory)
    db.commit()
    db.refresh(new_subcategory)

    logger.info(f"✅ Successfully created subcategory with username: {username}")

    return {
        "message": f"Subcategory created successfully by {username} ({role})",
        "subcategory": {
            "id": new_subcategory.affirm_sub_id,
            "category_id": new_subcategory.affirm_ctgr_id,
            "content": new_subcategory.affirm_sub_content,
            "background": new_subcategory.affirm_sub_background,
            "created_by": new_subcategory.affirm_sub_created_by,
            "created_at": new_subcategory.affirm_sub_created_at,
            "updated_at": new_subcategory.affirm_sub_updated_at,
        },
    }

# ✅ UPDATE - Only admin/superadmin can edit content
@affirmation_router.put("/categories/{category_id}/subcategories/{subcategory_id}")
def update_subcategory(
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
    
    logger.info(f"🎯 Updating subcategory with username: {username}, role: {role}")
    
    category = db.query(AffirmationCategory).filter(AffirmationCategory.affirm_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    subcategory = db.query(AffirmationSubcategory).filter(
        AffirmationSubcategory.affirm_sub_id == subcategory_id,
        AffirmationSubcategory.affirm_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Subcategory not found")
    
    update_data = subcategory_update.model_dump(exclude_unset=True)
    
    if "content" in update_data:
        subcategory.affirm_sub_content = update_data["content"]
    if "background" in update_data:
        subcategory.affirm_sub_background = update_data["background"]
    
    db.commit()
    db.refresh(subcategory)
    
    return {
        "message": f"Subcategory updated successfully by {username} ({role})",
        "subcategory": {
            "id": subcategory.affirm_sub_id,
            "category_id": subcategory.affirm_ctgr_id,
            "content": subcategory.affirm_sub_content,
            "background": subcategory.affirm_sub_background,
            "created_by": subcategory.affirm_sub_created_by,
            "created_at": subcategory.affirm_sub_created_at,
            "updated_at": subcategory.affirm_sub_updated_at
        }
    }

# ✅ DELETE - Only admin/superadmin can delete content
@affirmation_router.delete("/categories/{category_id}/subcategories/{subcategory_id}")
def delete_subcategory(
    category_id: int, 
    subcategory_id: int, 
    db: Session = Depends(get_db),
    authorization: str = Header(None, alias="Authorization")
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Deleting subcategory with username: {username}, role: {role}")
    
    category = db.query(AffirmationCategory).filter(AffirmationCategory.affirm_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    subcategory = db.query(AffirmationSubcategory).filter(
        AffirmationSubcategory.affirm_sub_id == subcategory_id,
        AffirmationSubcategory.affirm_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Subcategory not found")
    
    deleted_content = subcategory.affirm_sub_content
    db.delete(subcategory)
    db.commit()
    
    return {"message": f"Subcategory '{deleted_content}' deleted successfully by {username} ({role})"}

# Existing analytics endpoints (accessible by all authenticated users)
@affirmation_router.get("/affirmations")
def get_affirmations(
    day: date = Query(default=date.today()), 
    db: Session = Depends(get_db)
):
    today_rows = db.execute(
        text("""
            SELECT ilo_user_id, user_affirm_created_at
            FROM user_affirmation_subcategories
            WHERE CAST(user_affirm_created_at AS DATE) = :day
        """),
        {"day": day}
    ).fetchall()

    today_count = len(today_rows)
    today_unique_users = len(set([r[0] for r in today_rows if r[0] is not None]))

    yesterday = day - timedelta(days=1)
    yesterday_rows = db.execute(
        text("""
            SELECT ilo_user_id, user_affirm_created_at
            FROM user_affirmation_subcategories
            WHERE CAST(user_affirm_created_at AS DATE) = :day
        """),
        {"day": yesterday}
    ).fetchall()

    yesterday_count = len(yesterday_rows)
    change_difference = today_count - yesterday_count

    return {
        "date": str(day),
        "total_affirmations": today_count,
        "unique_users": today_unique_users,
        "change_difference": change_difference
    }

@affirmation_router.get("/affirmations/range")
def get_affirmations_range(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db)
):
    rows = db.execute(
        text("""
            SELECT ilo_user_id, user_affirm_created_at
            FROM user_affirmation_subcategories
            WHERE CAST(user_affirm_created_at AS DATE) BETWEEN :start AND :end
        """),
        {"start": start_date, "end": end_date}
    ).fetchall()

    count_affirmations = len(rows)
    unique_users = len(set([r[0] for r in rows if r[0] is not None]))

    return {
        "start_date": str(start_date),
        "end_date": str(end_date),
        "total_affirmations": count_affirmations,
        "unique_users": unique_users
    }



@affirmation_router.get("/affirmations/users/by-date")
def get_affirmation_users_by_date(day: str, db: Session = Depends(get_db)):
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
                a.ilo_user_id,
                MIN(a.user_affirm_created_at) AS first_affirm_created_at
            FROM user_affirmation_subcategories a
            JOIN ilo_register r 
                ON r.ilo_user_id = a.ilo_user_id
            WHERE DATE(a.user_affirm_created_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                a.ilo_user_id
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
            "created_at": row.first_affirm_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }

