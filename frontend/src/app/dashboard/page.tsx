"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, ClipboardList, TrendingUp, Search, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";
import { getMe, matchJobs, listApplications, triggerScrape } from "@/lib/api";
import type { JobMatchResult, Application, User } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [matches, setMatches] = useState<JobMatchResult[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState("");
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    load();
  }, []);

  async function load() {
    try {
      const [u, apps] = await Promise.all([getMe(), listApplications()]);
      setUser(u);
      setApplications(apps);
      setSavedIds(new Set(apps.map((a) => a.job_id)));
      if (u.resume_text) {
        const m = await matchJobs(u.resume_text);
        setMatches(m);
      }
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  async function handleScrape() {
    setScraping(true);
    setScrapeMsg("");
    try {
      const res = await triggerScrape("software engineer", "New York, NY");
      setScrapeMsg(res.message);
      setTimeout(() => setScrapeMsg(""), 5000);
    } finally {
      setScraping(false);
    }
  }

  async function handleSave(jobId: number) {
    const { createApplication } = await import("@/lib/api");
    await createApplication(jobId);
    setSavedIds((prev) => new Set([...prev, jobId]));
    setApplications(await listApplications());
  }

  const stats = [
    { label: "Jobs Matched", value: matches.length, icon: Briefcase },
    { label: "Applications", value: applications.length, icon: ClipboardList },
    {
      label: "Avg Match Score",
      value: matches.length ? `${(matches.slice(0, 5).reduce((s, m) => s + m.match_score, 0) / Math.min(matches.length, 5)).toFixed(0)}%` : "—",
      icon: TrendingUp,
    },
    {
      label: "Active",
      value: applications.filter((a) => !["rejected"].includes(a.status)).length,
      icon: Zap,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.full_name ? `Welcome back, ${user.full_name.split(" ")[0]}` : "Dashboard"}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {matches.length > 0 ? `${matches.length} jobs ranked by AI match score` : "Upload your resume to get personalized matches"}
            </p>
          </div>
          <button onClick={handleScrape} className="btn-secondary" disabled={scraping}>
            <Search size={15} />
            {scraping ? "Scraping…" : "Refresh Jobs"}
          </button>
        </div>

        {scrapeMsg && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3 text-sm text-indigo-700">
            {scrapeMsg}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {matches.length === 0 ? (
          <div className="card p-12 text-center">
            <Briefcase size={40} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No matches yet</h3>
            <p className="text-gray-500 text-sm mb-4">
              Upload your resume to get AI-powered job matches tailored to your skills.
            </p>
            <a href="/resume" className="btn-primary">
              Upload Resume
            </a>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Matches for You</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((m) => (
                <JobCard
                  key={m.job.id}
                  match={m}
                  saved={savedIds.has(m.job.id)}
                  onSave={handleSave}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
