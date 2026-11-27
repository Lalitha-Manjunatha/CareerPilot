"""
CareerPilot – SQLAlchemy Database Models
Each class maps to a database table.
"""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    """Stores user accounts."""
    __tablename__ = "users"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(100), nullable=False)
    email      = Column(String(200), unique=True, index=True, nullable=False)
    hashed_pw  = Column(String(200), nullable=False)
    created_at = Column(DateTime, default=utcnow)

    # Relationships
    resumes      = relationship("Resume",             back_populates="user", cascade="all, delete-orphan")
    applications = relationship("Application",        back_populates="user", cascade="all, delete-orphan")
    cover_letters = relationship("CoverLetterRecord", back_populates="user", cascade="all, delete-orphan")


class Resume(Base):
    """Stores uploaded resume metadata and extracted text."""
    __tablename__ = "resumes"

    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename     = Column(String(255), nullable=False)
    extracted_text = Column(Text, default="")
    created_at   = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="resumes")


class Application(Base):
    """Tracks job/internship applications."""
    __tablename__ = "applications"

    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), nullable=False)
    company_name = Column(String(200), nullable=False)
    job_title    = Column(String(200), nullable=False)
    job_url      = Column(String(500), default="")
    applied_date = Column(String(20),  default="")   # ISO date string YYYY-MM-DD
    status       = Column(String(50),  default="Applied")  # Saved|Applied|Interview|Offer|Rejected
    notes        = Column(Text,        default="")
    created_at   = Column(DateTime,    default=utcnow)
    updated_at   = Column(DateTime,    default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="applications")


class CoverLetterRecord(Base):
    """Stores generated cover letters."""
    __tablename__ = "cover_letters"

    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), nullable=False)
    company_name = Column(String(200), default="")
    job_title    = Column(String(200), default="")
    content      = Column(Text, default="")
    created_at   = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="cover_letters")
