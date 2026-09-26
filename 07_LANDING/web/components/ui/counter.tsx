"use client";

import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { FLUID } from "@/components/ui/reveal";

type CounterProps = {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** Renders the sign character, e.g. "×" for multipliers. */
  times?: boolean;
};

/** Quiet numbers: monospaced, tabular, muted. (.agents/rules/ui-copy-standards §3) */
export function Counter({
  value,
  decimals = 0,
  duration = 1.5,
  prefix,
  suffix,
  className,
  times,
}: CounterProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  // `amount`, not a percentage `margin`: percentage root margins proved
  // unreliable for elements that are already on screen when the observer mounts.
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = React.useState(reduced ? value : 0);

  React.useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: FLUID,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [inView, reduced, value, duration]);

  return (
    <span ref={ref} className={cn("num", className)}>
      {prefix}
      {times ? "×" : null}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
