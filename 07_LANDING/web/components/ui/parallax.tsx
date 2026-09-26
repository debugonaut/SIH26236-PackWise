"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Scroll-linked depth. Offset is measured across the element's whole travel
 * through the viewport, so the effect reads as continuous rather than snapping
 * when the element enters.
 */
export function Parallax({
  children,
  className,
  speed = 60,
  /** Optional rotation and scale for a more cinematic layer. */
  rotate = 0,
  scaleTo,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  rotate?: number;
  scaleTo?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  const y = useTransform(smooth, [0, 1], [speed, -speed]);
  const r = useTransform(smooth, [0, 1], [-rotate, rotate]);
  const s = useTransform(smooth, [0, 1], [1, scaleTo ?? 1]);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={cn(className)}
      style={{ y, rotate: rotate ? r : undefined, scale: scaleTo ? s : undefined }}
    >
      {children}
    </motion.div>
  );
}

/** Progress of an element through the viewport, 0 to 1, smoothed. */
export function useSectionProgress<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.35"] });
  return { ref, progress: useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 }) };
}

/** A horizontal rule that draws itself as the section scrolls. */
export function ScrollRule({ className }: { className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });

  return (
    <div ref={ref} className={cn("relative h-px w-full overflow-hidden bg-line", className)}>
      <motion.div
        className="absolute inset-y-0 left-0 bg-accent"
        style={{ scaleX: reduced ? 1 : scrollYProgress, transformOrigin: "left" }}
      />
    </div>
  );
}
