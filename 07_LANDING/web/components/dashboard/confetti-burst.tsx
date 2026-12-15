"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------------------------------------------------------------------
   ConfettiBurst — one short, theme-coloured burst for the rare success moment.

   Gate check (find-animation-opportunities): fires once per session, on the
   first successful engine answer only — delight lives exclusively at the
   rare/first-time tier. Purpose is delight + state indication ("an answer
   arrived"), it never blocks interaction (pointer-events-none), it self-cleans
   in ~1.8s, and it renders nothing under prefers-reduced-motion. Colours come
   from the theme tokens, so it can never drift from the palette.
--------------------------------------------------------------------------- */

const COLORS = ["var(--accent)", "var(--accent-deep)", "var(--ok)", "var(--fg)"];

type Particle = {
  id: number;
  color: string;
  x: number;
  fall: number;
  rotate: number;
  w: number;
  h: number;
  round: boolean;
  delay: number;
  duration: number;
};

function makeParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, id) => {
    const spread = Math.random() * 2 - 1;
    return {
      id,
      color: COLORS[id % COLORS.length],
      x: spread * 150,
      fall: 130 + Math.random() * 140,
      rotate: (Math.random() * 360 + 180) * (spread > 0 ? 1 : -1),
      w: 4 + Math.random() * 3,
      h: 8 + Math.random() * 4,
      round: Math.random() > 0.7,
      delay: Math.random() * 0.12,
      duration: 0.9 + Math.random() * 0.5,
    };
  });
}

export function ConfettiBurst({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const particles = React.useMemo(() => makeParticles(26), []);

  React.useEffect(() => {
    const timer = setTimeout(onDone, 1800);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (reduced) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-40"
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-1 left-1/2"
          style={{
            width: p.w,
            height: p.h,
            marginLeft: -p.w / 2,
            backgroundColor: p.color,
            borderRadius: p.round ? "9999px" : "1px",
          }}
          initial={{ x: 0, y: -6, opacity: 0, rotate: 0 }}
          animate={{ x: p.x, y: p.fall, opacity: [0, 1, 1, 0], rotate: p.rotate }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
            opacity: { duration: p.duration, delay: p.delay, times: [0, 0.12, 0.65, 1] },
          }}
        />
      ))}
    </div>
  );
}
