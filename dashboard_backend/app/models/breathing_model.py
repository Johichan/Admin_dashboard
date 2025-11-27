from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime

class BreathingCategory(Base):
    """
    Breathing categories table
    Table: breathing_categories
    """
    __tablename__ = "breathing_categories"

    breath_ctgr_id = Column(Integer, primary_key=True, index=True)
    breath_ctgr_name = Column(String(100), nullable=False)
    breath_ctgr_icon_url = Column(String(255), nullable=True)
    breath_created_by = Column(String(255), nullable=True)
    breath_created_at = Column(DateTime, default=datetime.now, nullable=True)
    breath_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to subcategories
    subcategories = relationship("BreathingSubcategory", back_populates="category")


class BreathingSubcategory(Base):
    """
    Breathing subcategories table
    Table: breathing_subcategories
    """
    __tablename__ = "breathing_subcategories"

    breath_sub_id = Column(Integer, primary_key=True, index=True, autoincrement=True)  # Auto-increment primary key
    breath_ctgr_id = Column(Integer, ForeignKey("breathing_categories.breath_ctgr_id"), nullable=False)
    breath_sub_exercise = Column(String(100), nullable=False)  # Exercise name/description
    breath_sub_freq_hz = Column(Numeric(6, 2), nullable=True)   # Frequency in Hz (e.g., 432.00)
    breath_sub_video_url = Column(String(255), nullable=True)  # Video URL from Hetzner storage
    breath_sub_icon_url = Column(String(255), nullable=True)   # Icon URL
    breath_sub_created_by = Column(String(255), nullable=True) # This will be dynamically set
    breath_sub_created_at = Column(DateTime, default=datetime.now, nullable=True)
    breath_sub_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to category
    category = relationship("BreathingCategory", back_populates="subcategories")

