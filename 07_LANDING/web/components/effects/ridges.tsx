"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Layered ridges behind the hero, in the spirit of the parallax-landscape
 * reference: several horizons, each moving at its own rate, none of them a
 * mountain.
 *
 * Here each ridge is a barrier layer. The back ridge is a weak film and travels
 * least; the front ridge is the tight one and travels furthest. The motion is the
 * same idea as the animation reference, carrying our content instead of scenery.
 */

const RIDGES = [
  {
    d: "M0,196 C232,150 424,232 704,200 C984,168 1188,236 1440,186 L1440,420 L0,420 Z",
    fill: "color-mix(in oklab, var(--surface-2) 55%, var(--bg))",
    stroke: "color-mix(in oklab, var(--line) 140%, transparent)",
    travel: 10,
  },
  {
    d: "M0,238 C268,196 452,274 748,244 C1044,214 1216,278 1440,236 L1440,420 L0,420 Z",
    fill: "color-mix(in oklab, var(--surface-2) 88%, var(--bg))",
    stroke: "var(--line)",
    travel: 22,
  },
  {
    d: "M0,282 C300,244 468,314 776,288 C1084,262 1240,320 1440,282 L1440,420 L0,420 Z",
    fill: "var(--surface-2)",
    stroke: "var(--line)",
    travel: 36,
  },
  {
    d: "M0,330 C320,300 480,360 800,340 C1120,320 1268,372 1440,338 L1440,420 L0,420 Z",
    fill: "var(--surface-3)",
    stroke: "var(--line-strong)",
    travel: 54,
  },
];

export function RidgeBackdrop({ className }: { className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[62%]", className)}
    >
      {RIDGES.map((ridge, index) => (
        <Ridge key={index} ridge={ridge} index={index} progress={smooth} reduced={!!reduced} />
      ))}
    </div>
  );
}

function Ridge({
  ridge,
  index,
  progress,
  reduced,
}: {
  ridge: (typeof RIDGES)[number];
  index: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduced: boolean;
}) {
  const y = useTransform(progress, [0, 1], [0, -ridge.travel]);
  const scale = useTransform(progress, [0, 1], [1, 1.06 + index * 0.012]);

  return (
    <motion.svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      style={reduced ? undefined : { y, scale }}
      className="absolute inset-x-0 bottom-0 h-full w-full origin-bottom"
    >
      <path d={ridge.d} fill={ridge.fill} />
      <path
        d={ridge.d}
        fill="none"
        stroke={ridge.stroke}
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </motion.svg>
  );
}
