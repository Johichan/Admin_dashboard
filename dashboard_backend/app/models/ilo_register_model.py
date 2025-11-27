from sqlalchemy import Column, Integer, String, SmallInteger, Date, DateTime, Text
from core.database import Base
from datetime import datetime


class IloRegister(Base):
    __tablename__ = "ilo_register"

    reg_id = Column(Integer, primary_key=True, index=True)
    ilo_user_id = Column(String(20), nullable=False)
    reg_verify = Column(SmallInteger, default=0)
    reg_is_otp_verified = Column(SmallInteger, default=0)
    reg_otp = Column(Integer, nullable=True)
    reg_email_verify = Column(SmallInteger, default=0)
    reg_is_ilo_ques = Column(SmallInteger, default=0)

    reg_fname = Column(String(100), nullable=True)
    reg_lname = Column(String(100), nullable=True)
    reg_age = Column(Integer, nullable=True)
    reg_gender = Column(String(50), nullable=True)
    reg_dob = Column(Date, nullable=True)
    reg_mobile = Column(String(15), nullable=True)

    reg_email = Column(String(254), nullable=True)
    reg_otp_created_at = Column(DateTime, nullable=True)
    reg_fcm_token = Column(Text, nullable=True)
    reg_country_code = Column(String(20), nullable=True)

    reg_created_at = Column(DateTime, default=datetime.utcnow)
    reg_type = Column(String(50), default="manual")
    reg_password = Column(String(128), nullable=True)
    reg_updated_at = Column(DateTime, nullable=True)
