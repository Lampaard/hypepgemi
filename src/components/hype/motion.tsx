import { useEffect, useRef, useState, type ReactNode } from "react";
import AeroShards from "@/components/bits/AeroShards";
import AnimatedContent from "@/components/bits/AnimatedContent";
import ElectricLogo from "@/components/bits/ElectricLogo";
import GlitchText from "@/components/bits/GlitchText";
import ParticleRays from "@/components/bits/ParticleRays";
import Strands from "@/components/bits/Strands";
import { cn } from "@/lib/utils";

const NEON = ["#3ef0e0", "#b06bff"] as [string, string];

export function GlitchTitle({ text, size = "2rem" }: { text: string; size?: string }) {
  return (
    <GlitchText
      className="!mx-0 max-w-full text-left font-display"
      fontSize={size}
      fontWeight={800}
      color="#f4f1ff"
      shadowColors={NEON}
      mode="rgb"
      intensity={0.7}
      speed={0.4}
      trigger="always"
      enableShadows
    >
      {text}
    </GlitchText>
  );
}

export function PageEnter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <AnimatedContent trigger="mount" distance={32} duration={0.7} blur={8} ease="power3.out" className={className}>
      {children}
    </AnimatedContent>
  );
}

export function CosmosField() {
  const [shards, setShards] = useState(false);

  useEffect(() => {
    setShards(typeof navigator !== "undefined" && "gpu" in navigator);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <div className="absolute inset-0">
        <ParticleRays
          color="#3ef0e0"
          particleColor="#c9a6ff"
          intensity={0.7}
          spread={1.05}
          length={0.9}
          originX={0.42}
          angle={-4}
          rayCount={11}
          particleCount={5600}
          particleSize={0.9}
          speed={0.7}
          sparkle={0.9}
          intro
        />
      </div>
      {shards ? (
        <div className="absolute inset-0">
          <AeroShards
            shardColor="#5eeadf"
            accentColor="#b06bff"
            backgroundColor="transparent"
            placement="right"
            material="glass"
            count={220}
            shardSize={0.82}
            spread={0.85}
            speed={0.5}
            glow={0.38}
            grain={0.035}
            vignette={0.18}
            markers="none"
            mouseInteraction
            mouseStrength={0.32}
            holdToGather={false}
            pulseOnClick
            intro
            onError={() => setShards(false)}
          />
        </div>
      ) : null}
    </div>
  );
}

interface FlowFilament {
  baseAngle: number;
  spread: number;
  curve: number;
  freq: number;
  phase: number;
  speed: number;
  lenScale: number;
  hue: "cyan" | "blue" | "violet";
  width: number;
}

interface DriftParticle {
  angle: number;
  radius: number;
  speed: number;
  swayPhase: number;
  size: number;
  hue: "cyan" | "blue" | "violet";
}

function EnergyFlowCanvas({ boostRef, goldAura }: { boostRef: { current: number }; goldAura: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;

    // Persistent energy filaments so nothing flickers or jumps frame-to-frame
    const filaments: FlowFilament[] = Array.from({ length: 14 }, (_, i) => {
      const roll = i % 3;
      return {
        baseAngle: (i / 14) * Math.PI * 2 + (Math.sin(i * 2.1) * 0.14),
        spread: 0.18 + (i % 4) * 0.06,
        curve: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.16),
        freq: 2.1 + (i % 4) * 0.45,
        phase: i * 0.85,
        speed: 0.34 + (i % 5) * 0.07,
        lenScale: 0.86 + (i % 3) * 0.22,
        hue: roll === 0 ? "cyan" : roll === 1 ? "blue" : "violet",
        width: 1.15 + (i % 3) * 0.35,
      };
    });

    const particles: DriftParticle[] = Array.from({ length: 24 }, (_, i) => {
      const roll = i % 3;
      return {
        angle: (i / 24) * Math.PI * 2 + i * 0.37,
        radius: 0.35 + ((i * 19) % 100) / 145,
        speed: 0.08 + (i % 5) * 0.025,
        swayPhase: i * 1.1,
        size: 0.8 + (i % 3) * 0.45,
        hue: roll === 0 ? "cyan" : roll === 1 ? "blue" : "violet",
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    let elapsed = 0;

    const strokeColor = (hue: FlowFilament["hue"], alpha: number, core = false) => {
      if (goldAura) {
        return core
          ? `rgba(255, 245, 200, ${alpha})`
          : hue === "violet"
            ? `rgba(176, 107, 255, ${alpha * 0.85})`
            : `rgba(240, 193, 74, ${alpha})`;
      }
      if (core) {
        return hue === "cyan"
          ? `rgba(180, 248, 255, ${alpha})`
          : hue === "blue"
            ? `rgba(190, 220, 255, ${alpha})`
            : `rgba(222, 198, 255, ${alpha})`;
      }
      return hue === "cyan"
        ? `rgba(62, 240, 224, ${alpha})`
        : hue === "blue"
          ? `rgba(79, 134, 255, ${alpha})`
          : `rgba(155, 92, 255, ${alpha})`;
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!reduced) elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      boostRef.current *= Math.pow(0.28, dt);
      const breath = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
      const energy = Math.min(1, 0.5 + breath * 0.22 + boostRef.current * 0.35);

      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.21;
      const rad = Math.min(w, h) * (0.42 + breath * 0.06 + boostRef.current * 0.08);

      // Soft breathing radial glow behind the mark
      const aura = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
      if (goldAura) {
        aura.addColorStop(0, `rgba(240, 193, 74, ${0.2 * energy})`);
        aura.addColorStop(0.5, `rgba(176, 107, 255, ${0.12 * energy})`);
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        aura.addColorStop(0, `rgba(62, 240, 224, ${0.2 * energy})`);
        aura.addColorStop(0.45, `rgba(86, 114, 248, ${0.15 * energy})`);
        aura.addColorStop(0.75, `rgba(147, 51, 234, ${0.09 * energy})`);
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Draw smooth, continuously undulating energy streams radiating from the mark
      const segments = 18;
      for (const f of filaments) {
        const pulsePos = (elapsed * f.speed + f.phase * 0.17) % 1;
        const maxLen = baseR * (0.9 + f.lenScale * (0.55 + boostRef.current * 0.32));
        const pts: Array<{ x: number; y: number }> = [];

        for (let s = 0; s <= segments; s++) {
          const u = s / segments;
          const swirl = f.curve * u * u + Math.sin(u * f.freq * Math.PI - elapsed * 1.4 + f.phase) * f.spread * Math.sin(u * Math.PI * 0.85);
          const a = f.baseAngle + swirl + Math.sin(elapsed * 0.45 + f.phase) * 0.08;
          const dist = baseR * 0.62 + maxLen * u;
          pts.push({
            x: cx + Math.cos(a) * dist,
            y: cy + Math.sin(a) * dist,
          });
        }

        // Outer soft silk ribbon
        const startPt = pts[0];
        const endPt = pts[segments];
        const grad = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
        const tailStop = Math.max(0.05, pulsePos - 0.22);
        const headStop = Math.min(0.95, pulsePos + 0.18);
        grad.addColorStop(0, strokeColor(f.hue, 0.22 * energy));
        grad.addColorStop(tailStop, strokeColor(f.hue, 0.12 * energy));
        grad.addColorStop(Math.min(0.98, Math.max(0.02, pulsePos)), strokeColor(f.hue, 0.62 * energy));
        grad.addColorStop(headStop, strokeColor(f.hue, 0.12 * energy));
        grad.addColorStop(1, strokeColor(f.hue, 0));

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) {
          const prev = pts[s - 1];
          const curr = pts[s];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
        }
        ctx.lineTo(endPt.x, endPt.y);
        ctx.lineWidth = f.width * 2.5;
        ctx.strokeStyle = grad;
        ctx.stroke();

        // Crisp flowing inner core line
        const coreGrad = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
        coreGrad.addColorStop(0, strokeColor(f.hue, 0.1 * energy, true));
        coreGrad.addColorStop(tailStop, strokeColor(f.hue, 0.08 * energy, true));
        coreGrad.addColorStop(Math.min(0.98, Math.max(0.02, pulsePos)), strokeColor(f.hue, 0.72 * energy, true));
        coreGrad.addColorStop(headStop, strokeColor(f.hue, 0.06 * energy, true));
        coreGrad.addColorStop(1, strokeColor(f.hue, 0, true));

        ctx.lineWidth = f.width * 0.7;
        ctx.strokeStyle = coreGrad;
        ctx.stroke();
      }

      // Gently drifting laminar ember particles flowing outward
      for (const p of particles) {
        if (!reduced) {
          p.radius += dt * p.speed * (1 + boostRef.current * 0.65);
          p.angle += dt * 0.11;
          if (p.radius > 1.2) p.radius -= 0.92;
        }
        const fade = Math.sin(((p.radius - 0.28) / 0.92) * Math.PI);
        if (fade <= 0) continue;
        const dist = baseR * (0.65 + p.radius * 1.2);
        const sway = Math.sin(elapsed * 1.1 + p.swayPhase) * 0.06;
        const x = cx + Math.cos(p.angle + sway) * dist;
        const y = cy + Math.sin(p.angle + sway) * dist;
        ctx.fillStyle = strokeColor(p.hue, fade * 0.65 * energy, true);
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [boostRef, goldAura]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute -inset-4 size-[calc(100%+2rem)]" />;
}

export function ElectricMark() {
  const [goldAura, setGoldAura] = useState(false);
  const boostRef = useRef(0);

  return (
    <div
      className="pi-note-mark relative size-full cursor-pointer select-none"
      onClick={() => {
        boostRef.current = 0.85;
        setGoldAura((v) => !v);
      }}
      title="Tap to shift energy aura"
    >
      <EnergyFlowCanvas boostRef={boostRef} goldAura={goldAura} />
      <div className="pi-note-float relative z-10 size-full">
        <ElectricLogo
          src="/pi-note-mark.svg"
          color={goldAura ? "#f7d982" : "#5eeeff"}
          glowColor={goldAura ? "#f0c14a" : "#7c3aed"}
          scale={0.76}
          intensity={1.16}
          glow={1.32}
          thickness={1.28}
          strands={5}
          bend={0.72}
          crackle={0.55}
          arcs={1}
          flicker={0.08}
          fill={0.06}
          speed={1.05}
          interactive
          theme="dark"
        />
      </div>
    </div>
  );
}

export function StrandOrb({ className }: { className?: string }) {
  return (
    <div className={cn("size-16 shrink-0", className)} aria-hidden>
      <Strands
        colors={["#3ef0e0", "#9ff7ee", "#b06bff", "#f0c14a", "#5b4dff"]}
        count={4}
        speed={0.8}
        amplitude={0.85}
        thickness={1.05}
        glow={1.05}
        glass
        glassSize={0.9}
        energy={0.68}
        interactive
        intro
      />
    </div>
  );
}
