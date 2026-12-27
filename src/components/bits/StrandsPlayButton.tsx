import type { ButtonHTMLAttributes } from "react";
import { Play, Square } from "lucide-react";
import Strands from "@/components/bits/Strands";
import { cn } from "@/lib/utils";

const PLAY_COLORS = ["#3ef0e0", "#9ff7ee", "#b06bff", "#f0c14a"];
const STOP_COLORS = ["#ff3b5c", "#ff5d7a", "#ff8fa3", "#c9184a"];

export interface StrandsPlayButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  playing?: boolean;
  /** "hero" uses the live WebGL Strands shader (use once per view); "compact" uses lightweight animated SVG strands so long lists never hit WebGL context limits. */
  variant?: "compact" | "hero";
}

function SvgStrands({ playing }: { playing: boolean }) {
  const c1 = playing ? "#ff3b5c" : "#3ef0e0";
  const c2 = playing ? "#ff8fa3" : "#b06bff";
  const c3 = playing ? "#ff5d7a" : "#f0c14a";
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      className="pointer-events-none absolute inset-0 size-full"
      fill="none"
    >
      <path
        d="M-6 36 C 10 18, 22 50, 36 28 C 48 12, 56 38, 70 24"
        stroke={c1}
        strokeWidth="3.2"
        strokeLinecap="round"
        className="strand-wave strand-wave-a"
      />
      <path
        d="M-6 28 C 12 48, 26 14, 40 38 C 52 54, 58 22, 70 36"
        stroke={c2}
        strokeWidth="2.6"
        strokeLinecap="round"
        className="strand-wave strand-wave-b"
      />
      <path
        d="M-6 42 C 14 28, 24 18, 38 34 C 50 48, 56 30, 70 32"
        stroke={c3}
        strokeWidth="2"
        strokeLinecap="round"
        className="strand-wave strand-wave-c"
      />
    </svg>
  );
}

/**
 * Play/Stop button styled after React Bits Strands:
 * flowing cyan/violet/gold glass strands when ready to play, crimson/red strands with a Stop icon when active.
 */
export function StrandsPlayButton({
  playing = false,
  variant = "compact",
  className,
  type = "button",
  ...props
}: StrandsPlayButtonProps) {
  const isHero = variant === "hero";
  const colors = playing ? STOP_COLORS : PLAY_COLORS;

  return (
    <button
      type={type}
      data-playing={playing ? "true" : "false"}
      className={cn(
        "strands-btn group relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border transition-transform duration-150 ease-out active:scale-[0.94]",
        isHero ? "size-20" : "size-11",
        playing
          ? "border-[#ff5d7a]/70 bg-[#1c0b12] text-[#fff0f3] shadow-[0_0_24px_rgba(255,59,92,0.45)] hover:shadow-[0_0_32px_rgba(255,59,92,0.65)]"
          : "border-cyan/55 bg-[#0c1220] text-[#f4f1ff] shadow-[0_0_22px_rgba(62,240,224,0.34)] hover:shadow-[0_0_30px_rgba(176,107,255,0.48)]",
        className,
      )}
      {...props}
    >
      {isHero ? (
        <span aria-hidden className="pointer-events-none absolute -inset-2">
          <Strands
            colors={colors}
            count={4}
            speed={playing ? 1.35 : 0.85}
            amplitude={0.85}
            thickness={1.15}
            glow={1.25}
            glass
            glassSize={0.94}
            energy={playing ? 0.92 : 0.68}
            interactive={false}
            intro={false}
          />
        </span>
      ) : (
        <SvgStrands playing={playing} />
      )}

      {/* Subtle glass inner rim highlight */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset",
          playing
            ? "bg-gradient-to-b from-[#ff8fa3]/20 via-transparent to-black/35 ring-white/20"
            : "bg-gradient-to-b from-white/18 via-transparent to-black/35 ring-white/22",
        )}
      />

      <span className="relative z-10 flex items-center justify-center drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
        {playing ? (
          <Square className={cn("fill-current", isHero ? "size-7" : "size-4")} />
        ) : (
          <Play className={cn("fill-current", isHero ? "size-8 translate-x-0.5" : "size-4.5 translate-x-px")} />
        )}
      </span>
    </button>
  );
}
