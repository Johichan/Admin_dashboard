from fastapi import FastAPI, Depends, HTTPException, APIRouter
from sqlalchemy.orm import Session
from datetime import datetime
import logging
from models.user_model import User
from datetime import datetime
from core.database import get_db
from utils.email_utils import send_welcome_email

# PROJECT IMPORT
from schemas.user_schema import CreateUserRequest, CreatePasswordRequest, UpdateUserRequest
from utils.general_utils import get_current_user_role


# Routing
user_creation_router = APIRouter()


# Configure logging
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


# ---------- Create User ----------
@user_creation_router.post("/create-user")
async def create_user(
    request: CreateUserRequest, 
    db: Session = Depends(get_db),
    current_role: str = Depends(get_current_user_role)
):
    # Authorization check: Only superadmin can create superadmin
    if request.role == "superadmin" and current_role != "superadmin":
        raise HTTPException(
            status_code=403, 
            detail="Only superadmin can create another superadmin"
        )

    # Unique email
    if db.query(User).filter(User.email == request.email).first():
        raise HTTPException(status_code=400, detail="User with this email already exists")
    # Unique username
    if db.query(User).filter(User.username == request.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")

    new_user = User(
        username=request.username,
        email=request.email,
        temporary_password=request.temporary_password,
        usr_created_password=None,
        is_verified=True,
        role=request.role,
        status=request.status,
        created_at=datetime.now(),
        failed_login_attempts=0
    )
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        # Send credentials email
        try:
            send_welcome_email(
                to_email=new_user.email,
                username=new_user.username,
                temp_password=request.temporary_password
            )
        except Exception as e:
            logger.warning(f"User created but email sending failed: {e}")

        return {
            "success": True,
            "message": "User created successfully",
            "user_id": new_user.id,
            "email": new_user.email
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail="Error creating user")



# ---------- Create Password ----------
@user_creation_router.post("/create-password")
def create_password(request: CreatePasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.status == "inactive":
        raise HTTPException(status_code=403, detail="Account is inactive. Contact admin.")

    if user.temporary_password != request.temporary_password:
        raise HTTPException(status_code=401, detail="Invalid temporary password")

    if user.usr_created_password:
        raise HTTPException(status_code=400, detail="Password already created. Please login.")

    user.usr_created_password = request.new_password
    user.temporary_password = None
    user.updated_at = datetime.now()

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error creating password")

    return {"success": True, "message": "Password created successfully", "email": user.email}

# ---------- Read Users ----------
@user_creation_router.get("/users")
async def get_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return {
        "users": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "role": u.role,
                "status": u.status,
                "created_at": u.created_at,
                "last_login": u.last_login,
                "has_password": u.usr_created_password is not None
            }
            for u in users
        ]
    }

# ---------- Update User ----------
@user_creation_router.put("/update-user/{user_id}")
async def update_user(
    user_id: int, 
    request: UpdateUserRequest, 
    db: Session = Depends(get_db),
    current_role: str = Depends(get_current_user_role)
):
    # Get the user to be updated
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Authorization checks
    # 1. Admin cannot edit superadmin
    if target_user.role == "superadmin" and current_role != "superadmin":
        raise HTTPException(
            status_code=403, 
            detail="Only superadmin can modify another superadmin"
        )
    
    # 2. Cannot change role to superadmin unless you are superadmin
    if request.role == "superadmin" and current_role != "superadmin":
        raise HTTPException(
            status_code=403, 
            detail="Only superadmin can promote a user to superadmin"
        )

    # ensure uniqueness (exclude self)
    if db.query(User).filter(User.email == request.email, User.id != user_id).first():
        raise HTTPException(status_code=400, detail="Email already in use by another user")

    if db.query(User).filter(User.username == request.username, User.id != user_id).first():
        raise HTTPException(status_code=400, detail="Username already in use by another user")

    target_user.username = request.username
    target_user.email = request.email
    target_user.role = request.role
    target_user.status = request.status
    target_user.updated_at = datetime.now()

    try:
        db.commit()
        db.refresh(target_user)
        return {"success": True, "message": "User updated"}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error updating user")

# ---------- Soft Delete (status -> inactive) ----------
@user_creation_router.patch("/delete-user/{user_id}")
async def soft_delete_user(
    user_id: int, 
    db: Session = Depends(get_db),
    current_role: str = Depends(get_current_user_role)
):
    # Get the user to be deleted
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Authorization check: Admin cannot delete superadmin
    if target_user.role == "superadmin" and current_role != "superadmin":
        raise HTTPException(
            status_code=403, 
            detail="Only superadmin can deactivate another superadmin"
        )

    target_user.status = "inactive"
    target_user.updated_at = datetime.now()

    try:
        db.commit()
        return {"success": True, "message": "User deactivated"}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error deactivating user")

# (Optional) Restore user
@user_creation_router.patch("/restore-user/{user_id}")
async def restore_user(
    user_id: int, 
    db: Session = Depends(get_db),
    current_role: str = Depends(get_current_user_role)
):
    # Get the user to be restored
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Authorization check: Admin cannot restore superadmin
    if target_user.role == "superadmin" and current_role != "superadmin":
        raise HTTPException(
            status_code=403, 
            detail="Only superadmin can restore another superadmin"
        )

    target_user.status = "active"
    target_user.updated_at = datetime.now()

    try:
        db.commit()       
        return {"success": True, "message": "User restored"}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error restoring user")
