# /app/models/frequency_model.py
# Frequency audio database models

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime

class FrequencyCategory(Base):
    """
    Frequency categories table
    Table: frequency_categories
    """
    __tablename__ = "frequency_categories"

    freq_ctgr_id = Column(Integer, primary_key=True, index=True)
    freq_ctgr_name = Column(String(100), nullable=False)
    freq_ctgr_icon_url = Column(String(255), nullable=True)
    freq_ctgr_created_by = Column(String(255), nullable=True)
    freq_ctgr_created_at = Column(DateTime, default=datetime.now, nullable=True)
    freq_ctgr_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to subcategories
    subcategories = relationship("FrequencySubcategory", back_populates="category")

class FrequencySubcategory(Base):
    """
    Frequency subcategories table
    Table: frequency_subcategories
    """
    __tablename__ = "frequency_subcategories"

    freq_sub_id = Column(Integer, primary_key=True, index=True)
    freq_ctgr_id = Column(Integer, ForeignKey("frequency_categories.freq_ctgr_id"), nullable=False)
    freq_sub_content = Column(String(100), nullable=False)  # Frequency content/name
    freq_sub_freq_hz = Column(Numeric(6,2), nullable=True)  # Frequency in Hz (e.g., 432.00)
    freq_sub_video_url = Column(String(255), nullable=True)  # Audio URL from Hetzner storage (keeping original column name)
    freq_sub_icon_url = Column(String(255), nullable=True)   # Icon URL
    freq_sub_created_by = Column(String(255), nullable=True)
    freq_sub_created_at = Column(DateTime, default=datetime.now, nullable=True)
    freq_sub_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to category
    category = relationship("FrequencyCategory", back_populates="subcategories")