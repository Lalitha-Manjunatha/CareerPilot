"""
CareerPilot – Pydantic Schemas
These define the shape of data going into and out of the API.
Think of them as "contracts" between frontend and backend.
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator


# ──────────────────────────────────────────────
# Auth Schemas
# ──────────────────────────────────────────────

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def new_password_min_length(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


# ──────────────────────────────────────────────
# Application Schemas
# ──────────────────────────────────────────────

class ApplicationCreate(BaseModel):
    company_name: str
    job_title: str
    job_url: Optional[str] = ""
    applied_date: Optional[str] = ""
    status: Optional[str] = "Applied"
    notes: Optional[str] = ""

    @field_validator("company_name", "job_title")
    @classmethod
    def not_empty(cls, v):
        if not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("status")
    @classmethod
    def valid_status(cls, v):
        allowed = {"Saved", "Applied", "Interview", "Offer", "Rejected"}
        if v not in allowed:
            raise ValueError(f"Status must be one of {allowed}")
        return v


class ApplicationUpdate(BaseModel):
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    job_url: Optional[str] = None
    applied_date: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class ApplicationStatusPatch(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def valid_status(cls, v):
        allowed = {"Saved", "Applied", "Interview", "Offer", "Rejected"}
        if v not in allowed:
            raise ValueError(f"Status must be one of {allowed}")
        return v


class ApplicationResponse(BaseModel):
    id: int
    company_name: str
    job_title: str
    job_url: Optional[str] = ""
    applied_date: Optional[str] = ""
    status: str
    notes: Optional[str] = ""
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ApplicationStatsResponse(BaseModel):
    total: int
    status_counts: dict


# ──────────────────────────────────────────────
# Resume / AI Schemas
# ──────────────────────────────────────────────

class ResumeAnalysisResponse(BaseModel):
    summary: str
    technical_skills: List[str]
    soft_skills: List[str]
    education: List[str]
    experience: List[str]
    strengths: List[str]
    recommendations: List[str]


class JobMatchResponse(BaseModel):
    match_score: int
    matching_skills: List[str]
    missing_skills: List[str]
    recommended_skills: List[str]
    explanation: str
    suggestions: List[str]


class CoverLetterResponse(BaseModel):
    cover_letter: str
