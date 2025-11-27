from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime

class MeditationCategory(Base):
    """
    Meditation categories table
    Table: meditation_categories
    """
    __tablename__ = "meditation_categories"

    medit_ctgr_id = Column(Integer, primary_key=True, index=True)
    medit_ctgr_name = Column(String(100), nullable=False)
    medit_ctgr_icon_url = Column(String(255), nullable=True)
    medit_ctgr_created_by = Column(String(255), nullable=True)
    medit_ctgr_created_at = Column(DateTime, default=datetime.now, nullable=True)
    medit_ctgr_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to subcategories
    subcategories = relationship("MeditationSubcategory", back_populates="category")

class MeditationSubcategory(Base):
    """
    Meditation subcategories table
    Table: meditation_subcategories
    """
    __tablename__ = "meditation_subcategories"

    # Updated to autoincrement the medit_sub_id column
    medit_sub_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    medit_ctgr_id = Column(Integer, ForeignKey("meditation_categories.medit_ctgr_id"), nullable=False)
    medit_sub_content = Column(String(100), nullable=False)
    medit_sub_freq_hz = Column(Numeric(6, 2), nullable=True)  # Frequency in Hz (e.g., 432.00)
    medit_sub_video_url = Column(String(255), nullable=True)  # Video URL from Hetzner storage
    medit_sub_icon_url = Column(String(255), nullable=True)
    medit_sub_created_by = Column(String(255), nullable=True)
    medit_sub_created_at = Column(DateTime, default=datetime.now, nullable=True)
    medit_sub_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to category
    category = relationship("MeditationCategory", back_populates="subcategories")
