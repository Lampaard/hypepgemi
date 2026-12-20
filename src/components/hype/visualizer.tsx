import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const IDLE_LEVEL = 0.08;

export function Visualizer({
  playing,
  bars = 36,
  className,
}: {
  playing: boolean;
  bars?: number;
  className?: string;
}) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const valuesRef = useRef<Float32Array | null>(null);
  const levelRef = useRef(IDLE_LEVEL);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!valuesRef.current || valuesRef.current.length !== bars) {
      valuesRef.current = new Float32Array(bars).fill(IDLE_LEVEL);
    }
    const values = valuesRef.current;

    // Deterministic harmonic seeds so bars feel musical and stay visually cohesive across mounts.
    const seeds = Array.from({ length: bars }, (_, i) => {
      const norm = bars > 1 ? i / (bars - 1) : 0.5;
      const arch = 0.38 + 0.62 * Math.sin(norm * Math.PI);
      return {
        arch,
        p1: i * 0.43 + 0.6,
        p2: i * 0.91 + 1.4,
        s1: 1.8 + (i % 7) * 0.24,
        s2: 3.1 + ((i * 3) % 5) * 0.33,
      };
    });

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const targetLevel = playing ? (reduce ? 0.38 : 1) : IDLE_LEVEL;
      const levelLerp = 1 - Math.exp(-(playing ? 6.5 : 4.2) * dt);
      levelRef.current += (targetLevel - levelRef.current) * levelLerp;

      const time = now / 1000;
      let maxDelta = Math.abs(targetLevel - levelRef.current);

      for (let i = 0; i < bars; i++) {
        const el = refs.current[i];
        if (!el) continue;

        let target = IDLE_LEVEL;
        if (playing) {
          const { arch, p1, p2, s1, s2 } = seeds[i];
          if (reduce) {
            target = IDLE_LEVEL + (0.28 + 0.36 * arch) * levelRef.current;
          } else {
            // Layered smooth waves (no sharp Math.abs kinks) for liquid motion.
            const w1 = 0.5 + 0.5 * Math.sin(time * s1 + p1);
            const w2 = 0.5 + 0.5 * Math.sin(time * s2 - p2);
            const swell = 0.72 + 0.28 * Math.sin(time * 0.95 + i * 0.16);
            const energy = (0.18 + 0.82 * (0.64 * w1 + 0.36 * w2)) * arch * swell;
            target = Math.max(IDLE_LEVEL, Math.min(1, levelRef.current * energy));
          }
        }

        const cur = values[i];
        const k = target > cur ? 13 : 6.2;
        const next = cur + (target - cur) * (1 - Math.exp(-k * dt));
        values[i] = next;
        maxDelta = Math.max(maxDelta, Math.abs(target - next));

        el.style.transform = `scaleY(${next.toFixed(4)})`;
      }

      if (playing || maxDelta > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        for (let i = 0; i < bars; i++) {
          const el = refs.current[i];
          values[i] = IDLE_LEVEL;
          if (el) el.style.transform = `scaleY(${IDLE_LEVEL})`;
        }
        raf = 0;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [playing, bars]);

  return (
    <div aria-hidden className={cn("flex h-14 items-end gap-[3px] px-0.5", className)}>
      {Array.from({ length: bars }, (_, i) => {
        const norm = bars > 1 ? i / (bars - 1) : 0.5;
        const archOpacity = 0.45 + 0.5 * Math.sin(norm * Math.PI);
        return (
          <span
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="h-full flex-1 origin-bottom rounded-full bg-gradient-to-t from-gold/85 via-cyan to-cyan/80 will-change-transform"
            style={{ opacity: archOpacity, transform: `scaleY(${IDLE_LEVEL})` }}
          />
        );
      })}
    </div>
  );
}

export function Equalizer() {
  return (
    <span aria-hidden className="flex h-3.5 items-end gap-[2.5px]">
      <span className="eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-gold via-cyan to-cyan will-change-transform" />
      <span className="eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-cyan via-violet to-violet will-change-transform" />
      <span className="eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-gold/80 via-cyan to-cyan will-change-transform" />
    </span>
  );
}
