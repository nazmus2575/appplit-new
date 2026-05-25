"use client";
import Link from "next/link";
import { Zap, Search, Brain, ClipboardList, ChevronRight, Github } from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Aggregate Job Listings",
    desc: "Scrapes LinkedIn, Indeed, Greenhouse, and more via Playwright. Deduplicates across sources so you see each role once.",
  },
  {
    icon: Brain,
    title: "AI Match Scoring",
    desc: "Parses your resume with an LLM to extract skills and experience, then ranks every job by relevance — not just keyword overlap.",
  },
  {
    icon: ClipboardList,
    title: "Application Tracker",
    desc: "Track every job from Saved through Offer. Update statuses, add notes, and see your pipeline at a glance.",
  },
  {
    icon: Zap,
    title: "Autofill Applications",
    desc: "Background Celery workers use Playwright to autofill application forms with your resume data, saving hours per week.",
  },
];

const STACK = [
  { label: "Next.js 14", color: "bg-black text-white" },
  { label: "TypeScript", color: "bg-blue-600 text-white" },
  { label: "FastAPI", color: "bg-teal-600 text-white" },
  { label: "PostgreSQL", color: "bg-blue-800 text-white" },
  { label: "Redis", color: "bg-red-600 text-white" },
  { label: "Celery", color: "bg-green-600 text-white" },
  { label: "Playwright", color: "bg-violet-600 text-white" },
  { label: "Supabase", color: "bg-emerald-600 text-white" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <Zap size={22} /> Appplit
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary text-sm">
              Get started <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <Zap size={14} /> AI-Powered Job Matching
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
          Find jobs that <span className="text-indigo-600">actually match</span>
          <br />your skills
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          Appplit aggregates job listings from across the web, scores them against your resume
          using AI, and helps you track every application — all in one place.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/register" className="btn-primary px-6 py-3 text-base">
            Start for free <ChevronRight size={16} />
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base">
            Sign in
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-gray-100">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to land the job</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 flex gap-4">
              <div className="shrink-0 w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Upload your resume", desc: "Paste or upload your resume. The AI engine extracts your skills, experience, and education." },
              { step: "2", title: "Get ranked matches", desc: "Jobs scraped from LinkedIn, Indeed & more are ranked by AI match score against your profile." },
              { step: "3", title: "Apply & track", desc: "One-click save, autofill applications, and track every stage from saved to offer." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-gray-100">
        <h2 className="text-2xl font-bold text-center text-gray-700 mb-8">Built with</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {STACK.map(({ label, color }) => (
            <span key={label} className={`px-4 py-2 rounded-lg text-sm font-semibold ${color}`}>
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        Appplit &mdash; AI-Powered Job Matching Platform
      </footer>
    </div>
  );
}
