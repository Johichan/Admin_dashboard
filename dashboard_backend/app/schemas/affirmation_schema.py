from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# Category schemas
class CategoryCreate(BaseModel):
    name: str

class CategoryUpdate(BaseModel):
    name: str

    
class SubcategoryCreate(BaseModel):
    content: str
    background: Optional[str] = None

class SubcategoryUpdate(BaseModel):
    content: Optional[str] = None
    background: Optional[str] = None

class SubcategoryResponse(BaseModel):
    id: int
    category_id: int
    content: str
    background: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CategoryResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True