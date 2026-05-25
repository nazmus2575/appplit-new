"""
Celery task for automated application autofill via Playwright.
Run workers with: celery -A app.tasks.celery_app worker -Q autofill --loglevel=info
"""
import asyncio
import logging
from datetime import datetime
from app.tasks.celery_app import celery_app
from app.database import SessionLocal
from app import models

logger = logging.getLogger(__name__)


@celery_app.task(name="autofill_application", bind=True, max_retries=2)
def autofill_application(self, application_id: int, user_id: int):
    """
    Use Playwright to autofill a job application form with the user's resume data.
    """
    db = SessionLocal()
    try:
        application = db.query(models.Application).filter(
            models.Application.id == application_id,
            models.Application.user_id == user_id,
        ).first()

        if not application:
            logger.error(f"Application {application_id} not found")
            return {"status": "error", "message": "Application not found"}

        user = db.query(models.User).filter(models.User.id == user_id).first()
        job = db.query(models.Job).filter(models.Job.id == application.job_id).first()

        if not job.source_url:
            return {"status": "skipped", "message": "No application URL available"}

        success = asyncio.get_event_loop().run_until_complete(
            _run_autofill(job.source_url, user, job)
        )

        if success:
            application.status = "applied"
            application.applied_at = datetime.utcnow()
            application.autofill_used = True
            application.last_updated = datetime.utcnow()
            db.commit()
            return {"status": "success", "application_id": application_id}
        else:
            return {"status": "failed", "message": "Autofill could not complete — manual review required"}
    except Exception as exc:
        logger.exception(f"Autofill error for application {application_id}")
        self.retry(exc=exc, countdown=30)
    finally:
        db.close()


async def _run_autofill(url: str, user: models.User, job: models.Job) -> bool:
    from app.scraper.playwright_scraper import PlaywrightScraper
    scraper = PlaywrightScraper()
    return await scraper.autofill(
        url=url,
        user_data={
            "name": user.full_name or "",
            "email": user.email,
            "resume_text": user.resume_text or "",
            "skills": user.skills or [],
        },
    )
