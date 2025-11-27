from fastapi import Depends, HTTPException, APIRouter
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import logging
import jwt

# Models & DB
from models.user_model import User
from core.database import get_db
from core.config import JWT_SECRET_KEY, JWT_ALGORITHM, JWT_ACCESS_TOKEN_EXPIRE_MINUTES

# Schemas
from schemas.login_schema import LoginRequest


# Routing
login_router = APIRouter()

# Configure logging
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


# ------------------ JWT Helper ------------------
def create_access_token(data: dict, expires_delta: timedelta = None):
    """Generate a JWT access token."""
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt


# ------------------ LOGIN ROUTE ------------------
@login_router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    logger.info("=== LOGIN ATTEMPT ===")
    logger.info(f"Request Email: {request.email}")
    
    # Fetch user
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        logger.warning(f"No user found with email '{request.email}'")
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Password check (simple, since you’re comparing plain-text now)
    if user.usr_created_password != request.password:
        logger.warning(f"Invalid password for {user.email}")
        user.failed_login_attempts = (user.failed_login_attempts or 0) + 1
        db.commit()
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Update login info
    user.last_login = datetime.now()
    user.failed_login_attempts = 0
    db.commit()

    # ✅ Generate JWT (store username inside)
    access_token_expires = timedelta(hours=2)
    payload = {
        "sub": user.username,           # <── username as subject
        "email": user.email,
        "role": user.role,
        "exp": datetime.utcnow() + access_token_expires,
    }
    access_token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)

    logger.info(f"Login SUCCESS for {user.username} ({user.email})")

    # ✅ Return username + token to frontend
    return {
        "success": True,
        "id": user.id,
        "username": user.username,       # <── now included
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "last_login": user.last_login.isoformat(),
        "access_token": access_token,    # <── JWT token
        "token_type": "bearer"
    }
    # 👇 This will print the response in your terminal
    print("=== LOGIN RESPONSE ===")
    print(response_data)
    print("======================")

    # ✅ Return success + token
    return response_data