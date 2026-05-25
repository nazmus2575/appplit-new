"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import StatusBadge from "@/components/StatusBadge";
import MatchScore from "@/components/MatchScore";
import { listApplications, updateApplication, deleteApplication } from "@/lib/api";
import type { Application, ApplicationStatus } from "@/types";
import clsx from "clsx";

const STATUSES: ApplicationStatus[] = ["saved", "applied", "phone_screen", "interview", "offer", "rejected"];

const COLUMNS: { status: ApplicationStatus; label: string; color: string }[] = [
  { status: "saved", label: "Saved", color: "border-gray-200" },
  { status: "applied", label: "Applied", color: "border-blue-200" },
  { status: "phone_screen", label: "Phone Screen", color: "border-violet-200" },
  { status: "interview", label: "Interview", color: "border-amber-200" },
  { status: "offer", label: "Offer", color: "border-emerald-200" },
  { status: "rejected", label: "Rejected", color: "border-rose-200" },
];

export default function ApplicationsPage() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    load();
  }, []);

  async function load() {
    const data = await listApplications().catch(() => []);
    setApps(data);
    setLoading(false);
  }

  async function handleStatusChange(id: number, status: string) {
    setUpdating(id);
    await updateApplication(id, { status });
    setApps((prev) => prev.map((a) => a.id === id ? { ...a, status: status as ApplicationStatus } : a));
    setUpdating(null);
  }

  async function handleDelete(id: number) {
    await deleteApplication(id);
    setApps((prev) => prev.filter((a) => a.id !== id));
  }

  const byStatus = (status: ApplicationStatus) => apps.filter((a) => a.status === status);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Application Tracker</h1>
          <p className="text-gray-500 text-sm">{apps.length} applications tracked</p>
        </div>

        {apps.length === 0 ? (
          <div className="card p-12 text-center text-gray-400">
            <p className="mb-4">No applications yet. Save jobs from the Dashboard or Browse Jobs page.</p>
            <a href="/jobs" className="btn-primary">Browse Jobs</a>
          </div>
        ) : (
          <>
            {/* Kanban summary */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-8">
              {COLUMNS.map(({ status, label, color }) => (
                <div key={status} className={clsx("card p-3 border-t-2", color)}>
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <p className="text-2xl font-bold text-gray-900">{byStatus(status).length}</p>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Job</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Company</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Match</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Update Status</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Applied</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {apps.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 truncate max-w-48">{app.job.title}</div>
                        {app.job.location && <div className="text-xs text-gray-400">{app.job.location}</div>}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{app.job.company}</td>
                      <td className="px-4 py-3">
                        {app.match_score != null ? (
                          <MatchScore score={app.match_score} size="sm" />
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          className="input text-xs py-1 w-36"
                          value={app.status}
                          disabled={updating === app.id}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s.replace("_", " ")}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {app.job.source_url && (
                            <a href={app.job.source_url} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-indigo-600">
                              <ExternalLink size={14} />
                            </a>
                          )}
                          <button onClick={() => handleDelete(app.id)} className="text-gray-300 hover:text-rose-500 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
