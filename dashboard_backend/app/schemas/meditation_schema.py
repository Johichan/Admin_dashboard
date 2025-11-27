# /app/schemas/meditation_schema.py
# Meditation Pydantic schemas for request/response validation with video upload support

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SubcategoryBase(BaseModel):
    content: str
    frequency_hz: Optional[float] = None
    video_url: Optional[str] = None
    icon_url: Optional[str] = None

class SubcategoryCreate(BaseModel):
    """Schema for creating new meditation subcategory"""
    content: str
    frequency_hz: Optional[float] = None

class SubcategoryUpdate(BaseModel):
    """Schema for updating meditation subcategory"""
    content: Optional[str] = None
    frequency_hz: Optional[float] = None

class SubcategoryResponse(SubcategoryBase):
    """Schema for meditation subcategory response"""
    id: int
    category_id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CategoryBase(BaseModel):
    name: str
    icon_url: Optional[str] = None

class CategoryResponse(CategoryBase):
    """Schema for meditation category response"""
    id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True