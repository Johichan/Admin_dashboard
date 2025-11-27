# /app/schemas/frequency_schema.py
# Frequency audio Pydantic schemas for request/response validation

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SubcategoryBase(BaseModel):
    content: str
    frequency_hz: Optional[float] = None
    audio_url: Optional[str] = None  # Using audio_url for clarity
    icon_url: Optional[str] = None

class SubcategoryCreate(BaseModel):
    """Schema for creating new frequency audio subcategory"""
    content: str
    frequency_hz: Optional[float] = None

class SubcategoryUpdate(BaseModel):
    """Schema for updating frequency audio subcategory"""
    content: Optional[str] = None
    frequency_hz: Optional[float] = None

class SubcategoryResponse(SubcategoryBase):
    """Schema for frequency audio subcategory response"""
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
    """Schema for frequency audio category response"""
    id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True