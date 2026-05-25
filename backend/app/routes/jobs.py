from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter()


@router.get("", response_model=List[schemas.JobOut])
def list_jobs(
    search: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    job_type: Optional[str] = Query(None),
    platform: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    q = db.query(models.Job).filter(models.Job.is_active == True)
    if search:
        term = f"%{search.lower()}%"
        q = q.filter(
            models.Job.title.ilike(term) | models.Job.company.ilike(term) | models.Job.description.ilike(term)
        )
    if location:
        q = q.filter(models.Job.location.ilike(f"%{location}%"))
    if job_type:
        q = q.filter(models.Job.job_type == job_type)
    if platform:
        q = q.filter(models.Job.source_platform.ilike(f"%{platform}%"))
    return q.order_by(models.Job.posted_at.desc()).offset(skip).limit(limit).all()


@router.get("/{job_id}", response_model=schemas.JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Job not found")
    return job
