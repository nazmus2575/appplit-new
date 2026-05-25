import os
from celery import Celery

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "appplit",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=["app.tasks.scraper_tasks", "app.tasks.autofill_tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_routes={
        "scrape_jobs": {"queue": "scraping"},
        "autofill_application": {"queue": "autofill"},
    },
    beat_schedule={
        "refresh-jobs-every-6-hours": {
            "task": "scrape_jobs",
            "schedule": 6 * 60 * 60,  # every 6 hours
            "kwargs": {
                "keywords": "software engineer",
                "location": "New York, NY",
                "platforms": ["linkedin", "indeed"],
                "max_results": 100,
            },
        }
    },
)
