# /app/models/manifestation_model.py
# Manifestation database models

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime

class ManifestationCategory(Base):
    """
    Manifestation categories table
    Table: manifestation_categories
    """
    __tablename__ = "manifestation_categories"

    manifes_ctgr_id = Column(Integer, primary_key=True, index=True)
    manifes_ctgr_name = Column(String(100), nullable=False)
    manifes_ctgr_icon_url = Column(String(255), nullable=True)
    manifes_ctgr_created_by = Column(String(255), nullable=True)
    manifes_ctgr_created_at = Column(DateTime, default=datetime.now, nullable=True)
    manifes_ctgr_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to subcategories
    subcategories = relationship("ManifestationSubcategory", back_populates="category")

class ManifestationSubcategory(Base):
    """
    Manifestation subcategories table
    Table: manifestation_subcategories
    """
    __tablename__ = "manifestation_subcategories"

    manifes_sub_id = Column(Integer, primary_key=True, index=True)
    manifes_ctgr_id = Column(Integer, ForeignKey("manifestation_categories.manifes_ctgr_id"), nullable=False)
    manifes_sub_content = Column(String(100), nullable=False)
    manifes_sub_background = Column(String(255), nullable=True)
    manifes_sub_created_by = Column(String(255), nullable=True)
    manifes_sub_created_at = Column(DateTime, default=datetime.now, nullable=True)
    manifes_sub_updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=True)

    # Relationship to category
    category = relationship("ManifestationCategory", back_populates="subcategories")