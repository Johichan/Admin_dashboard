from sqlalchemy import Column, Integer, String, DateTime, Boolean
from core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    is_verified = Column(Boolean, default=True)
    role = Column(String, default="user")
    created_at = Column(DateTime)
    updated_at = Column(DateTime)
    last_login = Column(DateTime)
    failed_login_attempts = Column(Integer, default=0)
    status = Column(String, default="active")
    temporary_password = Column(String)
    usr_created_password = Column(String)