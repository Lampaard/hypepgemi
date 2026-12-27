import { useRef, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpecularButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

/**
 * Frosted glass button with a pointer-tracking specular rim highlight.
 * When `active` is true, a continuous cyan/gold/violet specular sweep orbits the border.
 */
export function SpecularButton({
  active = false,
  children,
  className,
  onPointerMove,
  onPointerLeave,
  type = "button",
  ...props
}: SpecularButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);

  function handleMove(e: PointerEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
      el.style.setProperty("--spec-x", `${x.toFixed(1)}%`);
      el.style.setProperty("--spec-y", `${y.toFixed(1)}%`);
    }
    onPointerMove?.(e);
  }

  function handleLeave(e: PointerEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (el) {
      el.style.setProperty("--spec-x", "50%");
      el.style.setProperty("--spec-y", "18%");
    }
    onPointerLeave?.(e);
  }

  return (
    <button
      ref={ref}
      type={type}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      data-active={active ? "true" : "false"}
      className={cn(
        "specular-btn relative isolate flex min-h-11 min-w-14 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-transform duration-150 ease-out active:scale-[0.95]",
        active ? "specular-btn-active text-cyan" : "text-muted hover:text-fg",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="specular-rim pointer-events-none absolute inset-0 rounded-[inherit]" />
      <span aria-hidden className="specular-surface pointer-events-none absolute inset-[1.25px] rounded-[calc(1rem-1px)]" />
      <span aria-hidden className="specular-sheen pointer-events-none absolute inset-[1.25px] rounded-[calc(1rem-1px)]" />
      <span className="relative z-10 flex flex-col items-center justify-center gap-0.5">{children}</span>
    </button>
  );
}
