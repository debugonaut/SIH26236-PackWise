import * as React from "react";
import { cn } from "@/lib/utils";

export type Tone = "ok" | "refuse" | "error" | "neutral" | "accent";

const toneClasses: Record<Tone, string> = {
  ok: "border-ok/35 bg-ok-soft text-ok",
  refuse: "border-refuse/35 bg-refuse-soft text-refuse",
  error: "border-error/35 bg-error-soft text-error",
  accent: "border-accent/35 bg-accent-soft text-accent",
  neutral: "border-line bg-surface-2 text-fg-muted",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  mono = true,
  icon,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  mono?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] leading-none tracking-wide",
        mono ? "num" : "font-sans",
        toneClasses[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** A value plus its unit, kept inseparable. The API never encodes units in keys. */
export function Unit({ value, unit, className }: { value: React.ReactNode; unit?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1", className)}>
      <span className="num">{value}</span>
      {unit ? <span className="text-fg-subtle text-xs">{unit}</span> : null}
    </span>
  );
}
