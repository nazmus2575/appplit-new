import axios from "axios";
import type { Job, JobMatchResult, Application, User, ResumeParseResult } from "@/types";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auth ────────────────────────────────────────────────────────────────────

export async function register(email: string, password: string, full_name?: string): Promise<User> {
  const { data } = await api.post("/users/register", { email, password, full_name });
  return data;
}

export async function login(email: string, password: string): Promise<string> {
  const form = new URLSearchParams({ username: email, password });
  const { data } = await api.post("/users/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data.access_token;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get("/users/me");
  return data;
}

export async function updateMe(update: { full_name?: string; resume_text?: string; skills?: string[] }): Promise<User> {
  const { data } = await api.put("/users/me", update);
  return data;
}

// ── Jobs ────────────────────────────────────────────────────────────────────

export async function listJobs(params?: {
  search?: string;
  location?: string;
  job_type?: string;
}): Promise<Job[]> {
  const { data } = await api.get("/jobs", { params });
  return data;
}

export async function getJob(id: number): Promise<Job> {
  const { data } = await api.get(`/jobs/${id}`);
  return data;
}

// ── Applications ─────────────────────────────────────────────────────────────

export async function listApplications(): Promise<Application[]> {
  const { data } = await api.get("/applications");
  return data;
}

export async function createApplication(job_id: number, notes?: string): Promise<Application> {
  const { data } = await api.post("/applications", { job_id, notes });
  return data;
}

export async function updateApplication(
  id: number,
  update: { status?: string; notes?: string }
): Promise<Application> {
  const { data } = await api.put(`/applications/${id}`, update);
  return data;
}

export async function deleteApplication(id: number): Promise<void> {
  await api.delete(`/applications/${id}`);
}

// ── AI ───────────────────────────────────────────────────────────────────────

export async function parseResume(resume_text: string): Promise<ResumeParseResult> {
  const { data } = await api.post("/ai/parse-resume", { resume_text });
  return data;
}

export async function matchJobs(resume_text: string): Promise<JobMatchResult[]> {
  const { data } = await api.post("/ai/match", { resume_text });
  return data;
}

export async function triggerScrape(keywords: string, location: string): Promise<{ task_id: string; message: string }> {
  const { data } = await api.post("/ai/scrape", {
    keywords,
    location,
    platforms: ["linkedin", "indeed"],
    max_results: 50,
  });
  return data;
}
