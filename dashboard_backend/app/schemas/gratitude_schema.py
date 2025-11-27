# /app/schemas/gratitude_schema.py
# Gratitude Pydantic schemas for request/response validation

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SubcategoryBase(BaseModel):
    content: str
    background: Optional[str] = None

class SubcategoryCreate(SubcategoryBase):
    """Schema for creating new gratitude subcategory"""
    pass

class SubcategoryUpdate(BaseModel):
    """Schema for updating gratitude subcategory"""
    content: Optional[str] = None
    background: Optional[str] = None

class SubcategoryResponse(SubcategoryBase):
    """Schema for gratitude subcategory response"""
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
    """Schema for gratitude category response"""
    id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True