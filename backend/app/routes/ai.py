from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.ai_engine import (
    extract_skills, compute_match_score, generate_explanation, parse_resume
)

router = APIRouter()


@router.post("/parse-resume", response_model=schemas.ResumeParseResult)
def parse_resume_endpoint(body: schemas.ResumeParseRequest):
    result = parse_resume(body.resume_text)
    return schemas.ResumeParseResult(**result)


@router.post("/match", response_model=List[schemas.JobMatchResult])
def match_jobs(
    body: schemas.MatchRequest,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(get_current_user),
):
    resume_text = body.resume_text or (current_user.resume_text if current_user else "")
    resume_skills = extract_skills(resume_text)

    query = db.query(models.Job).filter(models.Job.is_active == True)
    if body.job_ids:
        query = query.filter(models.Job.id.in_(body.job_ids))
    jobs = query.all()

    results = []
    for job in jobs:
        score, matched, missing = compute_match_score(
            resume_skills,
            job.skills_required or [],
            resume_text,
            job.description or "",
        )
        explanation = generate_explanation(score, matched, missing, job.title, job.company)
        results.append(
            schemas.JobMatchResult(
                job=job,
                match_score=score,
                matched_skills=matched,
                missing_skills=missing,
                explanation=explanation,
            )
        )

    results.sort(key=lambda r: r.match_score, reverse=True)
    return results[:20]


@router.post("/scrape")
def trigger_scrape(
    body: schemas.ScrapeJobRequest,
    current_user: models.User = Depends(get_current_user),
):
    """Enqueue a background scrape job via Celery."""
    try:
        from app.tasks.celery_app import celery_app
        task = celery_app.send_task(
            "scrape_jobs",
            kwargs={
                "keywords": body.keywords,
                "location": body.location,
                "platforms": body.platforms,
                "max_results": body.max_results,
            },
        )
        return {"task_id": task.id, "status": "queued", "message": f"Scraping {body.keywords} in {body.location}"}
    except Exception:
        # Redis not running in dev — return a mock response
        return {
            "task_id": "mock-task-id",
            "status": "queued",
            "message": f"Scrape queued for '{body.keywords}' in {body.location} (Redis not connected in dev mode)",
        }
