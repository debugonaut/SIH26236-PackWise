"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A quiet engineering grid. It drifts, but only just — separation on this page
 * comes from hairlines and blur, never from glow.
 */
export function GridBackdrop({ className, size = 64 }: { className?: string; size?: number }) {
  const reduced = useReducedMotion();
  // Masked top and bottom rather than overlaid with a vignette, so the grid
  // dissolves instead of reading as scan lines.
  const mask = "linear-gradient(to bottom, transparent, black 16%, black 58%, transparent 95%)";
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <motion.div
        className="absolute -inset-[30%]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: `${size}px ${size}px`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
        animate={reduced ? undefined : { x: [0, size], y: [0, size] }}
        transition={{ duration: 26, ease: "linear", repeat: Infinity }}
      />
    </div>
  );
}

/** Paper grain, so the large flat cream surfaces do not band. */
export function NoiseOverlay({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none fixed inset-0 z-0 opacity-[0.028] mix-blend-multiply dark:mix-blend-overlay", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }}
    />
  );
}

/** Thin reading-progress rule pinned to the top of the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-100 h-px origin-left bg-accent"
      style={{ scaleX }}
    />
  );
}

/**
 * The mandatory large-type tagline moment (.agents/skills/landing-page-design §B11).
 * Words start muted and resolve to full text colour one at a time, in reading
 * order, as they cross a trigger line.
 */
export function TaglineReveal({
  text,
  className,
  highlight = [],
}: {
  text: string;
  className?: string;
  highlight?: number[];
}) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  const total = words.length;

  return (
    <p ref={ref} className={cn("flex flex-wrap gap-x-[0.28em] gap-y-1", className)}>
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          scrollYProgress={scrollYProgress}
          range={[index / total, (index + 1.2) / total]}
          reduced={!!reduced}
          highlight={highlight.includes(index)}
        >
          {word}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  scrollYProgress,
  range,
  reduced,
  highlight,
}: {
  children: React.ReactNode;
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
  reduced: boolean;
  highlight: boolean;
}) {
  const opacity = useTransform(scrollYProgress, range, [0.26, 1]);
  const y = useTransform(scrollYProgress, range, [6, 0]);

  return (
    <motion.span
      style={reduced ? undefined : { opacity, y }}
      className={cn("inline-block", !reduced && "will-change-[opacity,transform]", highlight && "text-accent")}
    >
      {children}
    </motion.span>
  );
}
