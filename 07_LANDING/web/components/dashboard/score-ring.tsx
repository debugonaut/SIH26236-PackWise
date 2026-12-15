"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { FLUID } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";

/* ---------------------------------------------------------------------------
   ScoreRing — the engine's match score as a compact animated gauge.

   Purpose: state indication (find-animation-opportunities gate) — the single
   number a farmer scans first, drawn as a ring so the top pick reads as
   "prioritised" the way the competitor's suitability gauge does. One mount
   animation (~1.1s, ease-fluid, the landing's own token), then it sits still.
   Colour is semantic, per globals.css: ok = passes, accent = marginal,
   error = fails. Reduced motion: no sweep, final value only.
--------------------------------------------------------------------------- */

const SIZE = 56;
const STROKE = 5;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

function toneFor(score: number): string {
  if (score >= 70) return "var(--ok)";
  if (score >= 40) return "var(--accent)";
  return "var(--refuse)";
}

export function ScoreRing({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const pct = Math.max(0, Math.min(100, Math.round(score)));
  const target = C * (1 - pct / 100);

  return (
    <div
      className={cn("relative size-14 shrink-0", className)}
      role="img"
      aria-label={`Match score ${pct} out of 100`}
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden
        className="-rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth={STROKE}
        />
        <motion.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={toneFor(pct)}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: reduced ? target : C }}
          animate={{ strokeDashoffset: target }}
          transition={{ duration: 1.1, ease: FLUID, delay: reduced ? 0 : 0.2 }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        <Counter
          value={pct}
          suffix="%"
          duration={1.1}
          className="text-[12.5px] font-semibold text-fg"
        />
      </span>
    </div>
  );
}
