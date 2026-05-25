export interface Job {
  id: number;
  title: string;
  company: string;
  location: string | null;
  job_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  description: string | null;
  requirements: string[];
  skills_required: string[];
  source_url: string | null;
  source_platform: string | null;
  posted_at: string | null;
  scraped_at: string;
  is_active: boolean;
}

export interface JobMatchResult {
  job: Job;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  explanation: string;
}

export interface Application {
  id: number;
  user_id: number;
  job_id: number;
  status: ApplicationStatus;
  match_score: number | null;
  notes: string | null;
  applied_at: string | null;
  last_updated: string;
  autofill_used: boolean;
  job: Job;
}

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "phone_screen"
  | "interview"
  | "offer"
  | "rejected";

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  skills: string[];
  resume_text?: string | null;
  created_at: string;
}

export interface ResumeParseResult {
  skills: string[];
  experience_years: number;
  education: string[];
  summary: string;
}
