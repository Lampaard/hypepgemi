import { QUORUM, THRESHOLD } from "@/lib/hype-data";
import type { TrackStats } from "@/lib/hype-store";

export function ApprovalBar({ stats }: { stats: TrackStats }) {
  const pct = Math.round(stats.approval * 100);
  const passing = stats.approval >= THRESHOLD && stats.total > 0;
  const quorumMet = stats.total >= QUORUM;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold tabular-nums">
          {pct}% <span className="font-normal text-muted">approval</span>
        </span>
        <span className="text-muted">{quorumMet ? "quorum met" : `${Math.round(stats.total)}/${QUORUM} weight`}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Weighted approval"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className={`sparkle-bar h-full rounded-full transition-[width] duration-500 ${passing ? "sparkle-bar-cyan" : "sparkle-bar-violet"}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
        <div className="absolute inset-y-0 w-px bg-fg/80" style={{ left: "70%" }} />
      </div>
    </div>
  );
}
