import type { ApplicationStatus } from "@/types";
import clsx from "clsx";

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; class: string }> = {
  saved: { label: "Saved", class: "bg-gray-100 text-gray-700" },
  applied: { label: "Applied", class: "bg-blue-50 text-blue-700" },
  phone_screen: { label: "Phone Screen", class: "bg-violet-50 text-violet-700" },
  interview: { label: "Interview", class: "bg-amber-50 text-amber-700" },
  offer: { label: "Offer", class: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", class: "bg-rose-50 text-rose-600" },
};

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.saved;
  return <span className={clsx("badge", cfg.class)}>{cfg.label}</span>;
}
