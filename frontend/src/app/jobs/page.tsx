"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter } from "lucide-react";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";
import { listJobs, listApplications, createApplication } from "@/lib/api";
import type { Job, Application } from "@/types";

const LOCATIONS = ["", "Remote", "New York, NY", "San Francisco, CA"];
const JOB_TYPES = ["", "full-time", "part-time", "contract"];
const PLATFORMS = ["", "LinkedIn", "Indeed", "Greenhouse"];

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    init();
  }, []);

  async function init() {
    const apps = await listApplications().catch(() => [] as Application[]);
    setSavedIds(new Set(apps.map((a) => a.job_id)));
    await fetchJobs();
  }

  async function fetchJobs() {
    setLoading(true);
    try {
      const data = await listJobs({
        search: search || undefined,
        location: location || undefined,
        job_type: jobType || undefined,
      });
      setJobs(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await fetchJobs();
  }

  async function handleSave(jobId: number) {
    await createApplication(jobId);
    setSavedIds((prev) => new Set([...prev, jobId]));
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Browse Jobs</h1>
          <p className="text-gray-500 text-sm">Aggregated from LinkedIn, Indeed, Greenhouse, and more</p>
        </div>

        {/* Filters */}
        <form onSubmit={handleSearch} className="card p-4 mb-6 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="text-xs font-medium text-gray-600 block mb-1">Search</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input pl-8"
                placeholder="Title, company, or skill"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="w-44">
            <label className="text-xs font-medium text-gray-600 block mb-1">Location</label>
            <select className="input" value={location} onChange={(e) => setLocation(e.target.value)}>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l || "Any location"}</option>)}
            </select>
          </div>
          <div className="w-36">
            <label className="text-xs font-medium text-gray-600 block mb-1">Type</label>
            <select className="input" value={jobType} onChange={(e) => setJobType(e.target.value)}>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{t || "Any type"}</option>)}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            <Filter size={14} /> Filter
          </button>
        </form>

        <p className="text-sm text-gray-500 mb-4">{jobs.length} jobs found</p>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading jobs…</div>
        ) : jobs.length === 0 ? (
          <div className="card p-12 text-center text-gray-400">No jobs match your filters.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} saved={savedIds.has(job.id)} onSave={handleSave} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
