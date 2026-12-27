import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MeshFlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * Animated fluid mesh-gradient button styled in Hype4Pi's cyan, violet, and gold palette.
 */
export function MeshFlowButton({ children, className, type = "button", ...props }: MeshFlowButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "mesh-flow-btn group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl px-5 text-sm font-bold tracking-[0.01em] text-fg shadow-[0_0_24px_rgba(62,240,224,0.18)] ring-1 ring-white/20 transition-transform duration-150 ease-out hover:shadow-[0_0_32px_rgba(176,107,255,0.34)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="mesh-flow-bg pointer-events-none absolute inset-0" />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-bg/20 transition-colors duration-200 group-hover:bg-bg/10" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-px rounded-[11px] bg-gradient-to-b from-white/22 via-transparent to-black/25 opacity-80"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2 drop-shadow-[0_1px_8px_rgba(7,6,13,0.7)]">
        {children}
      </span>
    </button>
  );
}
