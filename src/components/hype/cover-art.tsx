import type { Track } from "@/lib/hype-data";
import { cn } from "@/lib/utils";

export function CoverArt({
  track,
  className,
}: {
  track: Pick<Track, "art" | "hue" | "hue2" | "title">;
  className?: string;
}) {
  if (track.art) {
    return <img src={track.art} alt="" className={cn("size-full object-cover", className)} />;
  }
  return (
    <div
      role="img"
      aria-label={`Cover for ${track.title}`}
      className={cn("relative size-full overflow-hidden", className)}
      style={{
        background: `conic-gradient(from 210deg, oklch(0.72 0.16 ${track.hue}), oklch(0.38 0.14 ${track.hue2}), oklch(0.16 0.04 270) 58%, oklch(0.62 0.18 ${track.hue}))`,
      }}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "repeating-radial-gradient(circle at 50% 62%, transparent 0 10%, oklch(1 0 0 / 0.16) 10.4%, transparent 11%)",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center font-display text-[42%] leading-none text-fg/90"
      >
        π
      </span>
    </div>
  );
}
