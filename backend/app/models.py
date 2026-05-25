from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    resume_text = Column(Text)
    skills = Column(JSON, default=list)

    applications = relationship("Application", back_populates="user")


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    company = Column(String, nullable=False)
    location = Column(String)
    job_type = Column(String)          # full-time, part-time, contract, remote
    salary_min = Column(Integer)
    salary_max = Column(Integer)
    description = Column(Text)
    requirements = Column(JSON, default=list)
    skills_required = Column(JSON, default=list)
    source_url = Column(String)
    source_platform = Column(String)   # LinkedIn, Indeed, Greenhouse, etc.
    external_id = Column(String, unique=True)
    posted_at = Column(DateTime)
    scraped_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    applications = relationship("Application", back_populates="job")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    status = Column(String, default="saved")   # saved, applied, phone_screen, interview, offer, rejected
    match_score = Column(Float)
    notes = Column(Text)
    applied_at = Column(DateTime)
    last_updated = Column(DateTime, default=datetime.utcnow)
    autofill_used = Column(Boolean, default=False)

    user = relationship("User", back_populates="applications")
    job = relationship("Job", back_populates="applications")
