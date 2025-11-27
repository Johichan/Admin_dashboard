# /app/schemas/manifestation_schema.py
# Manifestation Pydantic schemas for request/response validation

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SubcategoryBase(BaseModel):
    content: str
    background: Optional[str] = None

class SubcategoryCreate(SubcategoryBase):
    """Schema for creating new manifestation subcategory"""
    pass

class SubcategoryUpdate(BaseModel):
    """Schema for updating manifestation subcategory"""
    content: Optional[str] = None
    background: Optional[str] = None

class SubcategoryResponse(SubcategoryBase):
    """Schema for manifestation subcategory response"""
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
    """Schema for manifestation category response"""
    id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True