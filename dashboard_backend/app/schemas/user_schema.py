
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ---------- Login Request Schema ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------- Create User Schema ----------
class CreateUserRequest(BaseModel):
    username: str
    email: EmailStr
    temporary_password: str
    role: str  # Example: "admin", "superadmin", "user"
    status: str  # Example: "active", "inactive"


# ---------- Create Password Schema ----------
class CreatePasswordRequest(BaseModel):
    email: EmailStr
    temporary_password: str
    new_password: str


# ---------- Update User Schema ----------
class UpdateUserRequest(BaseModel):
    username: str
    email: EmailStr
    role: str
    status: str


# (Optional) Response Schemas
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str
    status: str
    created_at: datetime
    last_login: Optional[datetime]

    class Config:
        from_attributes = True
