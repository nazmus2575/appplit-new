from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ── User ────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class UserOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    skills: List[str] = []
    resume_text: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    resume_text: Optional[str] = None
    skills: Optional[List[str]] = None


# ── Auth ────────────────────────────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None


# ── Job ─────────────────────────────────────────────────────────────────────

class JobOut(BaseModel):
    id: int
    title: str
    company: str
    location: Optional[str]
    job_type: Optional[str]
    salary_min: Optional[int]
    salary_max: Optional[int]
    description: Optional[str]
    requirements: List[str] = []
    skills_required: List[str] = []
    source_url: Optional[str]
    source_platform: Optional[str]
    posted_at: Optional[datetime]
    scraped_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


class JobMatchResult(BaseModel):
    job: JobOut
    match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    explanation: str


# ── Application ──────────────────────────────────────────────────────────────

class ApplicationCreate(BaseModel):
    job_id: int
    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


class ApplicationOut(BaseModel):
    id: int
    user_id: int
    job_id: int
    status: str
    match_score: Optional[float]
    notes: Optional[str]
    applied_at: Optional[datetime]
    last_updated: datetime
    autofill_used: bool
    job: JobOut

    class Config:
        from_attributes = True


# ── AI ───────────────────────────────────────────────────────────────────────

class ResumeParseRequest(BaseModel):
    resume_text: str


class ResumeParseResult(BaseModel):
    skills: List[str]
    experience_years: int
    education: List[str]
    summary: str


class MatchRequest(BaseModel):
    resume_text: str
    job_ids: Optional[List[int]] = None


# ── Scraper ──────────────────────────────────────────────────────────────────

class ScrapeJobRequest(BaseModel):
    keywords: str
    location: str = "Remote"
    platforms: List[str] = ["linkedin", "indeed"]
    max_results: int = 50
