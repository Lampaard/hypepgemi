import { useEffect, useState, type ReactNode } from "react";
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

export function ElectricMark() {
  return (
    <ElectricLogo
      src="/pi-mark.svg"
      color="#3ef0e0"
      glowColor="#b06bff"
      scale={0.88}
      intensity={1.05}
      glow={1.2}
      thickness={1.2}
      strands={4}
      bend={0.4}
      crackle={1.15}
      arcs={1}
      flicker={0.4}
      fill={0}
      speed={1.6}
      interactive
      theme="dark"
    />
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
