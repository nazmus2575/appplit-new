from datetime import datetime, timedelta
import random
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import Job

SEED_JOBS = [
    {
        "title": "Senior Software Engineer",
        "company": "Stripe",
        "location": "New York, NY",
        "job_type": "full-time",
        "salary_min": 180000,
        "salary_max": 240000,
        "description": "We are looking for a Senior Software Engineer to join our Payments Infrastructure team. You'll design and build highly reliable distributed systems that process millions of transactions daily.",
        "requirements": ["5+ years of software engineering experience", "Experience with distributed systems", "Strong CS fundamentals"],
        "skills_required": ["Python", "Go", "PostgreSQL", "Redis", "Kubernetes", "AWS"],
        "source_platform": "LinkedIn",
        "external_id": "stripe-sse-001",
    },
    {
        "title": "Full Stack Engineer",
        "company": "Vercel",
        "location": "Remote",
        "job_type": "full-time",
        "salary_min": 150000,
        "salary_max": 200000,
        "description": "Join Vercel's product team to build the future of web development. Work on Next.js, our edge runtime, and developer tooling used by millions.",
        "requirements": ["3+ years full-stack experience", "Proficiency in TypeScript and React", "Experience with Node.js backends"],
        "skills_required": ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Redis"],
        "source_platform": "Greenhouse",
        "external_id": "vercel-fse-001",
    },
    {
        "title": "Backend Engineer - AI Platform",
        "company": "Anthropic",
        "location": "San Francisco, CA",
        "job_type": "full-time",
        "salary_min": 200000,
        "salary_max": 280000,
        "description": "Build the infrastructure that powers Claude and other AI systems at scale. Work on model serving, evaluation pipelines, and developer APIs.",
        "requirements": ["Strong Python skills", "Experience with ML infrastructure", "Distributed systems knowledge"],
        "skills_required": ["Python", "FastAPI", "PostgreSQL", "Celery", "Redis", "Docker", "AWS"],
        "source_platform": "LinkedIn",
        "external_id": "anthropic-be-001",
    },
    {
        "title": "Software Engineer - Data Platform",
        "company": "Databricks",
        "location": "New York, NY",
        "job_type": "full-time",
        "salary_min": 160000,
        "salary_max": 220000,
        "description": "Design and scale our data lakehouse platform serving thousands of enterprise customers. You'll work on query optimization, storage engines, and our open-source Delta Lake project.",
        "requirements": ["Experience with big data technologies", "Python or Scala proficiency", "Understanding of distributed databases"],
        "skills_required": ["Python", "Scala", "Spark", "SQL", "PostgreSQL", "Kubernetes"],
        "source_platform": "Indeed",
        "external_id": "databricks-se-001",
    },
    {
        "title": "Full Stack Developer",
        "company": "Linear",
        "location": "Remote",
        "job_type": "full-time",
        "salary_min": 140000,
        "salary_max": 190000,
        "description": "Build the project management tool that the best engineering teams love. We care deeply about performance, design, and developer experience.",
        "requirements": ["3+ years of full-stack development", "TypeScript expertise", "Eye for great product design"],
        "skills_required": ["TypeScript", "React", "Next.js", "GraphQL", "PostgreSQL", "Node.js"],
        "source_platform": "LinkedIn",
        "external_id": "linear-fsd-001",
    },
    {
        "title": "Platform Engineer",
        "company": "Figma",
        "location": "New York, NY",
        "job_type": "full-time",
        "salary_min": 170000,
        "salary_max": 230000,
        "description": "Work on the infrastructure that enables designers and developers worldwide to collaborate in real time. Responsibilities include real-time sync, our multiplayer engine, and CDN architecture.",
        "requirements": ["Strong backend engineering skills", "Experience with WebSockets or real-time systems", "Interest in developer tools"],
        "skills_required": ["TypeScript", "Node.js", "PostgreSQL", "Redis", "Kubernetes", "WebSockets"],
        "source_platform": "Greenhouse",
        "external_id": "figma-pe-001",
    },
    {
        "title": "AI/ML Engineer",
        "company": "OpenAI",
        "location": "San Francisco, CA",
        "job_type": "full-time",
        "salary_min": 220000,
        "salary_max": 350000,
        "description": "Join our team to advance the state of AI. You'll work on improving our models, building evaluation frameworks, and deploying AI systems at massive scale.",
        "requirements": ["Strong ML fundamentals", "Python expertise", "Experience with PyTorch or JAX"],
        "skills_required": ["Python", "PyTorch", "FastAPI", "PostgreSQL", "Redis", "Celery", "Docker"],
        "source_platform": "LinkedIn",
        "external_id": "openai-mle-001",
    },
    {
        "title": "Software Engineer - Backend",
        "company": "Notion",
        "location": "New York, NY",
        "job_type": "full-time",
        "salary_min": 155000,
        "salary_max": 210000,
        "description": "Notion is the connected workspace for modern teams. You'll work on our block-based editor backend, real-time collaboration, and our public API.",
        "requirements": ["Backend development experience", "Understanding of database design", "Interest in productivity tools"],
        "skills_required": ["TypeScript", "Node.js", "PostgreSQL", "Redis", "AWS", "Docker"],
        "source_platform": "Indeed",
        "external_id": "notion-swe-001",
    },
    {
        "title": "Software Engineer - Automation",
        "company": "Zapier",
        "location": "Remote",
        "job_type": "full-time",
        "salary_min": 130000,
        "salary_max": 175000,
        "description": "Build automation workflows that connect thousands of apps. You'll work on our workflow engine, task queuing, and integrations platform.",
        "requirements": ["Python experience", "Background in workflow systems or automation", "API integration expertise"],
        "skills_required": ["Python", "FastAPI", "Celery", "Redis", "PostgreSQL", "Playwright"],
        "source_platform": "LinkedIn",
        "external_id": "zapier-se-001",
    },
    {
        "title": "Full Stack Engineer - Growth",
        "company": "Airbnb",
        "location": "New York, NY",
        "job_type": "full-time",
        "salary_min": 165000,
        "salary_max": 225000,
        "description": "Drive growth through A/B experiments, new acquisition channels, and user funnel optimization. Work across frontend and backend to ship high-impact features.",
        "requirements": ["Full-stack experience", "Data-driven mindset", "Experience with A/B testing frameworks"],
        "skills_required": ["TypeScript", "React", "Next.js", "Python", "PostgreSQL", "Redis"],
        "source_platform": "Greenhouse",
        "external_id": "airbnb-fse-001",
    },
    {
        "title": "Backend Engineer - Scraping & Data",
        "company": "Apollo.io",
        "location": "Remote",
        "job_type": "full-time",
        "salary_min": 140000,
        "salary_max": 190000,
        "description": "Build and scale web scraping infrastructure to keep our B2B database fresh and accurate. Work on browser automation, data pipelines, and deduplication systems.",
        "requirements": ["Web scraping experience", "Python proficiency", "Understanding of anti-bot systems"],
        "skills_required": ["Python", "Playwright", "Celery", "Redis", "PostgreSQL", "FastAPI"],
        "source_platform": "LinkedIn",
        "external_id": "apollo-be-001",
    },
    {
        "title": "Software Engineer",
        "company": "GitHub",
        "location": "Remote",
        "job_type": "full-time",
        "salary_min": 160000,
        "salary_max": 215000,
        "description": "Work on the platform that 100M+ developers use every day. Opportunities across Copilot, Actions, Pages, and our developer APIs.",
        "requirements": ["Strong engineering fundamentals", "Experience with large-scale web applications", "Passion for developer tools"],
        "skills_required": ["Ruby", "TypeScript", "React", "PostgreSQL", "Redis", "Kubernetes"],
        "source_platform": "Indeed",
        "external_id": "github-swe-001",
    },
]


def seed_database():
    db: Session = SessionLocal()
    try:
        if db.query(Job).count() > 0:
            return
        for i, job_data in enumerate(SEED_JOBS):
            days_ago = random.randint(1, 14)
            job = Job(
                **job_data,
                posted_at=datetime.utcnow() - timedelta(days=days_ago),
                scraped_at=datetime.utcnow() - timedelta(hours=random.randint(1, 24)),
            )
            db.add(job)
        db.commit()
        print(f"[seed] Inserted {len(SEED_JOBS)} jobs")
    finally:
        db.close()
