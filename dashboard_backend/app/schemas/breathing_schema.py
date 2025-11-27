# schemas/breathing_schema.py
# Pydantic schemas for breathing API request/response validation

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# Request Schemas
class BreathingSubcategoryCreate(BaseModel):
    exercise: str = Field(..., description="The name of the breathing exercise")
    frequency_hz: Optional[float] = Field(None, description="The frequency in Hz (if applicable)")

class BreathingSubcategoryUpdate(BaseModel):
    exercise: Optional[str] = Field(None, description="The name of the breathing exercise")
    frequency_hz: Optional[float] = Field(None, description="The frequency in Hz (if applicable)")

# Response Schemas
class BreathingCategory(BaseModel):
    id: int
    name: str
    icon_url: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True
        
    @classmethod
    def from_orm(cls, obj):
        return cls(
            id=obj.breath_ctgr_id,
            name=obj.breath_ctgr_name,
            icon_url=obj.breath_ctgr_icon_url,
            created_by=obj.breath_created_by,
            created_at=obj.breath_created_at,
            updated_at=obj.breath_updated_at
        )

class BreathingSubcategory(BaseModel):
    id: int
    category_id: int
    exercise: str
    frequency_hz: Optional[float] = None
    video_url: Optional[str] = None
    icon_url: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True
    
    @classmethod
    def from_orm(cls, obj):
        return cls(
            id=obj.breath_sub_id,
            category_id=obj.breath_ctgr_id,
            exercise=obj.breath_sub_exercise,
            frequency_hz=obj.breath_sub_freq_hz,
            video_url=obj.breath_sub_video_url,
            icon_url=obj.breath_sub_icon_url,
            created_by=obj.breath_sub_created_by,
            created_at=obj.breath_sub_created_at,
            updated_at=obj.breath_sub_updated_at
        )

class BreathingCategoryList(BaseModel):
    categories: List[BreathingCategory]

class BreathingSubcategoryList(BaseModel):
    subcategories: List[BreathingSubcategory]

class BreathingSubcategoryResponse(BaseModel):
    message: str
    subcategory: BreathingSubcategory
    upload_status: Optional[str] = None

class DeleteResponse(BaseModel):
    message: str
    deleted_id: int
    had_video: bool

class AnalyticsResponse(BaseModel):
    total_entries: int
    unique_users: int
    start_date: str
    end_date: str
    change_difference: Optional[int] = None