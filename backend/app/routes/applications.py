from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import require_user
from app.ai_engine import extract_skills, compute_match_score, generate_explanation

router = APIRouter()

VALID_STATUSES = ["saved", "applied", "phone_screen", "interview", "offer", "rejected"]


@router.get("", response_model=List[schemas.ApplicationOut])
def list_applications(
    current_user: models.User = Depends(require_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Application)
        .filter(models.Application.user_id == current_user.id)
        .order_by(models.Application.last_updated.desc())
        .all()
    )


@router.post("", response_model=schemas.ApplicationOut, status_code=201)
def create_application(
    app_in: schemas.ApplicationCreate,
    current_user: models.User = Depends(require_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(models.Application)
        .filter(models.Application.user_id == current_user.id, models.Application.job_id == app_in.job_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already saved this job")

    job = db.query(models.Job).filter(models.Job.id == app_in.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Compute match score if resume is available
    match_score = None
    if current_user.resume_text:
        resume_skills = extract_skills(current_user.resume_text)
        score, _, _ = compute_match_score(
            resume_skills, job.skills_required or [],
            current_user.resume_text, job.description or ""
        )
        match_score = score

    application = models.Application(
        user_id=current_user.id,
        job_id=app_in.job_id,
        notes=app_in.notes,
        match_score=match_score,
        status="saved",
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.put("/{app_id}", response_model=schemas.ApplicationOut)
def update_application(
    app_id: int,
    update: schemas.ApplicationUpdate,
    current_user: models.User = Depends(require_user),
    db: Session = Depends(get_db),
):
    app = db.query(models.Application).filter(
        models.Application.id == app_id,
        models.Application.user_id == current_user.id,
    ).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    if update.status:
        if update.status not in VALID_STATUSES:
            raise HTTPException(status_code=400, detail=f"Invalid status. Choose from: {VALID_STATUSES}")
        app.status = update.status
        if update.status == "applied" and not app.applied_at:
            app.applied_at = datetime.utcnow()
    if update.notes is not None:
        app.notes = update.notes
    app.last_updated = datetime.utcnow()
    db.commit()
    db.refresh(app)
    return app


@router.delete("/{app_id}", status_code=204)
def delete_application(
    app_id: int,
    current_user: models.User = Depends(require_user),
    db: Session = Depends(get_db),
):
    app = db.query(models.Application).filter(
        models.Application.id == app_id,
        models.Application.user_id == current_user.id,
    ).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(app)
    db.commit()
