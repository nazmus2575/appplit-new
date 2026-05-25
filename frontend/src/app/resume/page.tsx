"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle, Brain, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import { getMe, parseResume, updateMe } from "@/lib/api";
import type { User, ResumeParseResult } from "@/types";

const SAMPLE_RESUME = `John Smith
Senior Software Engineer | New York, NY
john@example.com

SUMMARY
Full-stack engineer with 4+ years of experience building scalable web applications using Next.js, TypeScript, Python, and FastAPI. Passionate about developer tooling, AI integrations, and clean architecture.

EXPERIENCE
Software Engineer — Acme Corp (2022–Present)
- Built internal tooling platform with Next.js + FastAPI serving 500+ engineers
- Designed PostgreSQL schemas and Redis caching layer reducing latency by 60%
- Automated deployment pipelines using Docker and Kubernetes on AWS
- Integrated Celery + Redis for background job processing

Software Engineer Intern — StartupXYZ (2021–2022)
- Developed REST APIs with Python and FastAPI
- Wrote Playwright automation scripts for end-to-end testing
- Worked with Supabase and PostgreSQL for data persistence

EDUCATION
B.S. Computer Science — NYU Tandon School of Engineering (2021)

SKILLS
Python, TypeScript, JavaScript, Next.js, React, FastAPI, Node.js,
PostgreSQL, Redis, Celery, Docker, Kubernetes, AWS, Playwright,
Supabase, GraphQL, Git`;

export default function ResumePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [parsed, setParsed] = useState<ResumeParseResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    getMe().then((u) => {
      setUser(u);
      if (u.resume_text) setResumeText(u.resume_text);
    }).catch(() => router.push("/login"));
  }, []);

  async function handleParse() {
    if (!resumeText.trim()) return;
    setParsing(true);
    try {
      const result = await parseResume(resumeText);
      setParsed(result);
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      await updateMe({ resume_text: resumeText });
      const result = await parseResume(resumeText);
      setParsed(result);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">My Resume</h1>
          <p className="text-gray-500 text-sm">Paste your resume text — the AI engine will extract your skills and match you to jobs.</p>
        </div>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Input */}
          <div className="md:col-span-3 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Resume Text</span>
              <button
                onClick={() => setResumeText(SAMPLE_RESUME)}
                className="text-xs text-indigo-600 hover:underline"
              >
                Load sample resume
              </button>
            </div>
            <textarea
              className="input h-96 resize-none font-mono text-xs leading-relaxed"
              placeholder="Paste your resume here…"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={handleParse} className="btn-secondary" disabled={parsing || !resumeText.trim()}>
                <Brain size={15} />
                {parsing ? "Analyzing…" : "Analyze"}
              </button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center" disabled={saving || !resumeText.trim()}>
                {saved ? <CheckCircle size={15} /> : <Upload size={15} />}
                {saving ? "Saving…" : saved ? "Saved!" : "Save & Get Matches"}
              </button>
            </div>
          </div>

          {/* Parsed result */}
          <div className="md:col-span-2 flex flex-col gap-4">
            {parsed ? (
              <>
                <div className="card p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">AI Summary</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{parsed.summary}</p>
                </div>
                <div className="card p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Extracted Skills ({parsed.skills.length})</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.skills.map((s) => (
                      <span key={s} className="badge bg-indigo-50 text-indigo-700 border border-indigo-200 capitalize">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                {parsed.experience_years > 0 && (
                  <div className="card p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-1">Experience</h3>
                    <p className="text-2xl font-bold text-gray-900">{parsed.experience_years}+</p>
                    <p className="text-xs text-gray-500">years detected</p>
                  </div>
                )}
                {parsed.education.length > 0 && (
                  <div className="card p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Education</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.education.map((e) => (
                        <span key={e} className="badge bg-gray-100 text-gray-600 capitalize">{e}</span>
                      ))}
                    </div>
                  </div>
                )}
                <a href="/dashboard" className="btn-primary justify-center">
                  See Job Matches <ChevronRight size={15} />
                </a>
              </>
            ) : (
              <div className="card p-8 text-center text-gray-400 flex flex-col items-center gap-3">
                <Brain size={36} className="text-gray-200" />
                <p className="text-sm">Click &quot;Analyze&quot; to extract skills and get a personalized match score for every job.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
