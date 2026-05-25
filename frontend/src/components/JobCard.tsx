"use client";
import { MapPin, Building2, DollarSign, ExternalLink, BookmarkPlus, Check } from "lucide-react";
import type { Job, JobMatchResult } from "@/types";
import MatchScore from "./MatchScore";
import clsx from "clsx";

interface Props {
  job?: Job;
  match?: JobMatchResult;
  saved?: boolean;
  onSave?: (jobId: number) => void;
}

function salaryLabel(min: number | null, max: number | null): string {
  if (!min && !max) return "";
  const fmt = (n: number) => `$${(n / 1000).toFixed(0)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}

export default function JobCard({ job: jobProp, match, saved = false, onSave }: Props) {
  const job = jobProp ?? match?.job;
  if (!job) return null;
  const salary = salaryLabel(job.salary_min, job.salary_max);

  return (
    <div className="card p-5 hover:shadow-md transition-shadow flex flex-col gap-3">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{job.title}</h3>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
            <Building2 size={13} />
            <span>{job.company}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {match && <MatchScore score={match.match_score} size="sm" showLabel={false} />}
          {match && (
            <span
              className={clsx(
                "text-xs font-bold",
                match.match_score >= 75 ? "text-emerald-600" : match.match_score >= 50 ? "text-amber-600" : "text-rose-500"
              )}
            >
              {match.match_score.toFixed(0)}%
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
        {job.location && (
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {job.location}
          </span>
        )}
        {salary && (
          <span className="flex items-center gap-1">
            <DollarSign size={11} /> {salary}
          </span>
        )}
        {job.job_type && (
          <span className="badge bg-indigo-50 text-indigo-700">{job.job_type}</span>
        )}
        {job.source_platform && (
          <span className="badge bg-gray-100 text-gray-600">{job.source_platform}</span>
        )}
      </div>

      {job.skills_required && job.skills_required.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {job.skills_required.slice(0, 6).map((skill) => (
            <span
              key={skill}
              className={clsx(
                "badge border",
                match?.matched_skills.includes(skill.toLowerCase())
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-gray-50 text-gray-600 border-gray-200"
              )}
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {match && (
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{match.explanation}</p>
      )}

      <div className="flex gap-2 mt-auto pt-1">
        {onSave && (
          <button
            onClick={() => onSave(job.id)}
            className={clsx(
              "btn-secondary text-sm flex-1",
              saved && "text-emerald-700 border-emerald-200 bg-emerald-50"
            )}
          >
            {saved ? <Check size={14} /> : <BookmarkPlus size={14} />}
            {saved ? "Saved" : "Save Job"}
          </button>
        )}
        {job.source_url && (
          <a
            href={job.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <ExternalLink size={14} /> Apply
          </a>
        )}
      </div>
    </div>
  );
}
