"""
AI matching engine — uses keyword/TF-IDF scoring locally, with an optional
LLM call (Anthropic Claude) for richer explanations when an API key is set.
"""
import os
import re
from typing import List, Tuple

SKILL_KEYWORDS = [
    "python", "typescript", "javascript", "go", "rust", "java", "c++", "ruby",
    "react", "next.js", "nextjs", "vue", "angular", "node.js", "nodejs",
    "fastapi", "django", "flask", "express",
    "postgresql", "postgres", "mysql", "mongodb", "redis", "elasticsearch",
    "celery", "rabbitmq", "kafka",
    "docker", "kubernetes", "k8s", "aws", "gcp", "azure",
    "playwright", "selenium", "scrapy",
    "graphql", "rest", "grpc",
    "pytorch", "tensorflow", "sklearn", "scikit-learn", "pandas", "numpy",
    "git", "ci/cd", "github actions", "terraform",
    "websockets", "webrtc",
    "supabase", "firebase",
    "spark", "scala", "hadoop",
]


def _normalize(text: str) -> str:
    return text.lower()


def extract_skills(text: str) -> List[str]:
    """Extract recognized skill keywords from free text."""
    normalized = _normalize(text)
    found = []
    for skill in SKILL_KEYWORDS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, normalized):
            found.append(skill)
    return list(set(found))


def compute_match_score(
    resume_skills: List[str],
    job_skills: List[str],
    resume_text: str = "",
    job_description: str = "",
) -> Tuple[float, List[str], List[str]]:
    """
    Returns (score_0_to_100, matched_skills, missing_skills).

    Score = weighted blend of:
      - Jaccard similarity on skills (70%)
      - Description keyword overlap (30%)
    """
    resume_set = set(s.lower() for s in resume_skills)
    job_set = set(s.lower() for s in job_skills)

    if not job_set:
        return 50.0, [], []

    matched = resume_set & job_set
    missing = job_set - resume_set
    union = resume_set | job_set

    jaccard = len(matched) / len(union) if union else 0.0

    # Bonus: check if resume mentions job description terms
    desc_keywords = set(re.findall(r"\b\w{4,}\b", _normalize(job_description)))
    resume_words = set(re.findall(r"\b\w{4,}\b", _normalize(resume_text)))
    desc_overlap = len(desc_keywords & resume_words) / len(desc_keywords) if desc_keywords else 0.0

    raw = jaccard * 0.70 + desc_overlap * 0.30
    score = round(min(raw * 100 * 1.4, 99.0), 1)  # scale up, cap at 99

    return score, sorted(matched), sorted(missing)


def generate_explanation(
    score: float,
    matched: List[str],
    missing: List[str],
    job_title: str,
    company: str,
) -> str:
    """Generate a human-readable match explanation without an LLM."""
    if score >= 80:
        quality = "strong"
    elif score >= 60:
        quality = "good"
    elif score >= 40:
        quality = "moderate"
    else:
        quality = "low"

    matched_str = ", ".join(matched[:5]) if matched else "general experience"
    missing_str = ", ".join(missing[:3]) if missing else "none"

    explanation = (
        f"You're a {quality} match for {job_title} at {company} ({score}%). "
        f"Your resume aligns on: {matched_str}. "
    )
    if missing:
        explanation += f"Consider highlighting or upskilling in: {missing_str}."
    return explanation


def parse_resume(resume_text: str) -> dict:
    """
    Extract structured data from a resume.
    Uses heuristics; can be replaced with an LLM call.
    """
    skills = extract_skills(resume_text)

    # Rough experience year extraction
    year_matches = re.findall(r"(\d+)\+?\s+year", resume_text, re.IGNORECASE)
    experience_years = max((int(y) for y in year_matches), default=0)

    # Education keywords
    edu_keywords = ["bachelor", "master", "phd", "b.s.", "m.s.", "b.e.", "m.e.", "computer science", "engineering"]
    education = [kw.title() for kw in edu_keywords if kw in resume_text.lower()]

    # Build a short summary
    lines = [l.strip() for l in resume_text.split("\n") if len(l.strip()) > 30]
    summary = lines[0] if lines else "Experienced software professional."

    return {
        "skills": skills,
        "experience_years": experience_years,
        "education": education[:3],
        "summary": summary[:200],
    }
