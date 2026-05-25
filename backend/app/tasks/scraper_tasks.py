"""
Background Celery tasks for job scraping and deduplication.
Run workers with: celery -A app.tasks.celery_app worker -Q scraping --loglevel=info
"""
import asyncio
import logging
from datetime import datetime
from app.tasks.celery_app import celery_app
from app.database import SessionLocal
from app import models

logger = logging.getLogger(__name__)


@celery_app.task(name="scrape_jobs", bind=True, max_retries=3)
def scrape_jobs(self, keywords: str, location: str, platforms: list, max_results: int = 50):
    """
    Orchestrate scraping across multiple platforms, deduplicate results,
    and persist new jobs to the database.
    """
    logger.info(f"Starting scrape: '{keywords}' in {location} on {platforms}")
    all_jobs = []

    for platform in platforms:
        try:
            jobs = asyncio.get_event_loop().run_until_complete(
                _scrape_platform(platform, keywords, location, max_results // len(platforms))
            )
            all_jobs.extend(jobs)
        except Exception as exc:
            logger.error(f"Scrape failed for {platform}: {exc}")
            self.retry(exc=exc, countdown=60 * (self.request.retries + 1))

    new_count = _deduplicate_and_save(all_jobs)
    logger.info(f"Scrape complete: {len(all_jobs)} found, {new_count} new")
    return {"scraped": len(all_jobs), "new": new_count}


async def _scrape_platform(platform: str, keywords: str, location: str, limit: int) -> list:
    from app.scraper.playwright_scraper import PlaywrightScraper
    scraper = PlaywrightScraper()
    return await scraper.scrape(platform=platform, keywords=keywords, location=location, limit=limit)


def _deduplicate_and_save(raw_jobs: list) -> int:
    """Insert jobs that don't already exist (dedup by external_id or title+company)."""
    db = SessionLocal()
    new_count = 0
    try:
        for job_data in raw_jobs:
            ext_id = job_data.get("external_id")
            exists = (
                db.query(models.Job).filter(models.Job.external_id == ext_id).first()
                if ext_id
                else db.query(models.Job).filter(
                    models.Job.title == job_data.get("title"),
                    models.Job.company == job_data.get("company"),
                ).first()
            )
            if not exists:
                job = models.Job(**job_data, scraped_at=datetime.utcnow())
                db.add(job)
                new_count += 1
        db.commit()
    finally:
        db.close()
    return new_count
