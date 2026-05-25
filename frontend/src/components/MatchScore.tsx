import clsx from "clsx";

interface Props {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export default function MatchScore({ score, size = "md", showLabel = true }: Props) {
  const color =
    score >= 75 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-rose-500";
  const bg =
    score >= 75 ? "bg-emerald-50 border-emerald-200" : score >= 50 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200";
  const bar =
    score >= 75 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-rose-400";

  const sizeClass = size === "sm" ? "text-sm" : size === "lg" ? "text-2xl font-bold" : "text-base font-semibold";

  return (
    <div className={clsx("flex flex-col gap-1", size === "sm" ? "w-20" : "w-full max-w-xs")}>
      {showLabel && (
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">AI Match</span>
          <span className={clsx(sizeClass, color)}>{score.toFixed(0)}%</span>
        </div>
      )}
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <div className={clsx("h-full rounded-full transition-all", bar)} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
