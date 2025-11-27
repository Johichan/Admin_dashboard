# /app/api/v1/endpoints/affirmation_api.py
# Enhanced version with role-based access control

from fastapi import Depends, APIRouter, HTTPException, Header
from sqlalchemy.orm import Session
from core.database import get_db
from core.config import JWT_SECRET_KEY, JWT_ALGORITHM
import jwt
from typing import Tuple
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Routing
affirmation_router = APIRouter()

# ✅ Enhanced function that extracts both username and role from JWT
def get_current_user_and_role(authorization: str = Header(None, alias="Authorization"), db: Session = Depends(get_db)) -> Tuple[str, str]:
    """
    Extract username and role from JWT token
    Returns: (username, role)
    """
    logger.info(f"🔍 DEBUG: Authorization header received: {authorization}")
    
    if not authorization:
        logger.warning("❌ No authorization header found")
        return "anonymous", "user"
    
    try:
        # Extract token from "Bearer <token>"
        token = None
        if authorization.startswith("Bearer "):
            token = authorization.split(" ")[1]
        elif authorization.startswith("bearer "):
            token = authorization.split(" ")[1]
        else:
            token = authorization
        
        if not token:
            logger.warning("❌ No token found after parsing")
            return "anonymous", "user"
        
        # Decode JWT token
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        logger.info(f"✅ JWT payload decoded: {payload}")
        
        # Extract username and role from JWT
        username = payload.get("sub")
        role = payload.get("role", "user")
        
        if not username:
            logger.warning(f"❌ No 'sub' field found in JWT payload")
            return "anonymous", "user"
        
        logger.info(f"🎉 Successfully extracted username: {username}, role: {role}")
        return username, role
        
    except jwt.ExpiredSignatureError:
        logger.error("❌ JWT token has expired")
        return "anonymous", "user"
    except jwt.InvalidTokenError as e:
        logger.error(f"❌ Invalid JWT token: {e}")
        return "anonymous", "user"
    except Exception as e:
        logger.error(f"❌ Error extracting user: {e}")
        return "anonymous", "user"

# ✅ Role-based access control decorator
def require_admin_role(username: str, role: str):
    """
    Check if user has admin or superadmin role
    """
    if role not in ["admin", "superadmin"]:
        logger.warning(f"❌ Access denied for user {username} with role {role}")
        raise HTTPException(
            status_code=403, 
            detail=f"Access denied. Admin or SuperAdmin role required. Current role: {role}"
        )
    logger.info(f"✅ Access granted for user {username} with role {role}")