# Add to your affirmation_model.py
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from core.database import Base

class AffirmationSubcategory(Base):
    __tablename__ = "affirmation_subcategories"

    affirm_sub_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    affirm_ctgr_id = Column(Integer, ForeignKey("affirmation_categories.affirm_ctgr_id"), nullable=False)
    affirm_sub_content = Column(String, nullable=False)
    affirm_sub_background = Column(String, nullable=True)
    affirm_sub_created_by = Column(String, nullable=True)
    affirm_sub_created_at = Column(DateTime(timezone=True), server_default=func.now())
    affirm_sub_updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationship
    category = relationship("AffirmationCategory", back_populates="subcategories")

# Update AffirmationCategory to include relationship
class AffirmationCategory(Base):
    __tablename__ = "affirmation_categories"

    affirm_ctgr_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    affirm_ctgr_name = Column(String, unique=True, nullable=False)
    affirm_created_at = Column(DateTime(timezone=True), server_default=func.now())
    affirm_updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationship
    subcategories = relationship("AffirmationSubcategory", back_populates="category")