# /app/models/gratitude_model.py
# Fixed gratitude database models with proper auto-increment configuration

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime

class GratitudeCategory(Base):
    """
    Gratitude categories table
    Table: gratitude_categories
    """
    __tablename__ = "gratitude_categories"

    # ✅ FIXED: Explicitly set autoincrement=True for primary key
    gratit_ctgr_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    gratit_ctgr_name = Column(String(100), nullable=False)
    gratit_ctgr_icon_url = Column(String(255), nullable=True)
    gratit_ctgr_created_by = Column(String(255), nullable=True)
    gratit_ctgr_created_at = Column(DateTime, default=datetime.now, nullable=True)
    gratit_ctgr_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to subcategories
    subcategories = relationship("GratitudeSubcategory", back_populates="category")

class GratitudeSubcategory(Base):
    """
    Gratitude subcategories table  
    Table: gratitude_subcategories
    """
    __tablename__ = "gratitude_subcategories"

    # ✅ FIXED: Explicitly set autoincrement=True for primary key
    gratit_sub_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    gratit_ctgr_id = Column(Integer, ForeignKey("gratitude_categories.gratit_ctgr_id"), nullable=False)
    gratit_sub_content = Column(String(255), nullable=False)
    gratit_sub_background = Column(String(255), nullable=True)
    gratit_sub_created_by = Column(String(255), nullable=True)
    gratit_sub_created_at = Column(DateTime, default=datetime.now, nullable=True)
    gratit_sub_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to category
    category = relationship("GratitudeCategory", back_populates="subcategories")