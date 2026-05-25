# Appplit — AI-Powered Job Matching & Application Platform

Full-stack platform that aggregates job listings, ranks them against your resume using AI, and lets you track every application through your pipeline.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 · TypeScript · Tailwind CSS |
| Backend | FastAPI · Python 3.12 |
| Database | PostgreSQL (Supabase) / SQLite for local dev |
| Queue | Celery + Redis |
| Scraping | Playwright (LinkedIn, Indeed) |
| AI | Skill extraction + TF-IDF match scoring · Anthropic Claude API (optional) |

---

## Running locally (dev mode)

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Start API server (uses SQLite by default, seeds 12 sample jobs)
uvicorn app.main:app --reload --port 8000
```

API docs available at http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

### 3. (Optional) Redis + Celery workers

```bash
# In separate terminals:
redis-server

celery -A app.tasks.celery_app worker -Q scraping --loglevel=info
celery -A app.tasks.celery_app worker -Q autofill --loglevel=info
celery -A app.tasks.celery_app beat --loglevel=info
```

### 4. Full stack with Docker Compose

```bash
cp backend/.env.example backend/.env   # fill in secrets
docker compose up --build
```

---

## Key Features

### AI Match Engine (`backend/app/ai_engine.py`)
- Extracts skills from resume text using keyword + pattern matching
- Scores each job via weighted Jaccard similarity on skills + description overlap
- Returns top-N matches with per-skill breakdown and a human-readable explanation

### Web Scraping (`backend/app/scraper/playwright_scraper.py`)
- Headless Chromium via Playwright with randomised user-agents and `navigator.webdriver` masking
- Scrapes LinkedIn and Indeed job cards, parses title / company / location / link
- Deduplicates by `external_id` or `title+company` before inserting

### Background Processing (`backend/app/tasks/`)
- `celery_app.py` — Celery app wired to Redis with two named queues: `scraping` and `autofill`
- `scraper_tasks.py` — `scrape_jobs` task: orchestrates platform scrapers, deduplicates, persists
- `autofill_tasks.py` — `autofill_application` task: drives Playwright to fill name/email fields

### Application Tracker (`frontend/src/app/applications/page.tsx`)
- Six-stage pipeline: Saved → Applied → Phone Screen → Interview → Offer → Rejected
- Inline status dropdown updates via `PUT /api/applications/:id`
- Match score progress bar colour-coded by tier (green ≥75%, amber ≥50%, red <50%)

---

## API Endpoints

```
POST /api/users/register        Register
POST /api/users/login           Login (returns JWT)
GET  /api/users/me              Current user
PUT  /api/users/me              Update resume / skills

GET  /api/jobs                  List jobs (search, location, type filters)
GET  /api/jobs/:id              Job detail

POST /api/applications          Save a job
PUT  /api/applications/:id      Update status / notes
DELETE /api/applications/:id    Remove

POST /api/ai/parse-resume       Extract skills from resume text
POST /api/ai/match              Rank all jobs against a resume
POST /api/ai/scrape             Enqueue a Celery scrape job
```

---

## Environment Variables

See `backend/.env.example`. Key vars:

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./appplit.db` | PostgreSQL URL in production |
| `REDIS_URL` | `redis://localhost:6379/0` | Celery broker |
| `ANTHROPIC_API_KEY` | — | Optional: richer LLM explanations |
| `SECRET_KEY` | `dev-secret-key` | JWT signing key — **change in prod** |
