"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { GridBackdrop } from "@/components/effects/backdrop";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useContent } from "@/lib/use-content";

/*
 * The evidence base, as one scoreboard.
 *
 * Every number here already existed in `coverage.stats`; what changed is the
 * arrangement. One stat earns the hero slot (528 foods — the reach of the
 * database in a single glance), four ride beneath it in the reference's
 * two-by-two rhythm, and three complete the strip under the heading. The
 * sparkline is the only ornament: hand-drawn points, red, echoing the
 * portfolio-site reference without importing a chart library.
 */

/** Normalised points for the sparkline, 0–1, drawn left to right. */
const SPARK = [0.18, 0.3, 0.24, 0.42, 0.36, 0.52, 0.47, 0.63, 0.58, 0.74, 0.7, 0.88, 0.96];

function Sparkline() {
  const reduced = useReducedMotion();
  const w = 320;
  const h = 120;
  const step = w / (SPARK.length - 1);
  const pts = SPARK.map((v, i) => [i * step, h - v * h] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${w} ${h} L0 ${h} Z`;

  return (
    <div aria-hidden className="relative mt-8 w-full max-w-xs">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible">
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={area}
          fill="url(#spark-fill)"
          initial={reduced ? undefined : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.2, delay: 0.5 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.6, ease: [0.32, 0.72, 0, 1] }}
        />
        <motion.circle
          cx={pts[pts.length - 1][0]}
          cy={pts[pts.length - 1][1]}
          r={4}
          fill="var(--accent)"
          initial={reduced ? undefined : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.4, delay: 1.5 }}
        />
      </svg>
    </div>
  );
}

function BigStat({
  value,
  label,
  index,
  accent,
}: {
  value: number;
  label: string;
  index: number;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span
        className={cn(
          "num font-semibold leading-none tracking-tight",
          accent ? "text-5xl text-accent sm:text-6xl" : "text-3xl text-fg sm:text-4xl",
        )}
      >
        <Counter value={value} duration={1.2 + index * 0.12} />
        {accent ? "+" : ""}
      </span>
      <span className="text-[11.5px] leading-snug text-fg-subtle">{label}</span>
    </div>
  );
}

export function Coverage() {
  const t = useTranslations("Coverage");
  const { coverage } = useContent();

  // Hero: the foods number. Secondary: the four the reference's 2×2 slot holds.
  const hero = coverage.stats.find((s) => s.value === 528) ?? coverage.stats[0];
  const secondary = ["results reproduced", "numbered requirements", "material families", "selection methods"]
    .map((label) => coverage.stats.find((s) => s.label === label))
    .filter((s): s is (typeof coverage.stats)[number] => Boolean(s));
  const strip = coverage.stats.filter((s) => s !== hero && !secondary.includes(s));

  return (
    <Section id="evidence" className="overflow-hidden">
      <GridBackdrop size={44} />

      <div className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* Left: the claim, the sparkline, the way in. */}
        <Reveal className="lg:pt-6">
          <div className="flex flex-col items-start">
            <span className="num text-[11px] font-medium tracking-[0.18em] text-accent uppercase">
              {t("eyebrow")}
            </span>
            <h2 className="mt-4 max-w-md text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
              {coverage.heading}
            </h2>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-fg-muted">
              {coverage.lede}
            </p>
            <Sparkline />
            <Button href="#questions" variant="secondary" size="sm" className="mt-8">
              {t("correctnessLabel")}
            </Button>
          </div>

          {/* The three remaining stats ride under the heading, small. */}
          <Stagger className="mt-10 grid grid-cols-3 gap-4" step={0.08}>
            {strip.map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="flex flex-col gap-1 border-t border-line pt-3">
                  <span className="num text-xl font-semibold tracking-tight text-fg">
                    <Counter value={stat.value} duration={1.1} />
                  </span>
                  <span className="text-[10.5px] leading-snug text-fg-subtle">{stat.label}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Reveal>

        {/* Right: the hero number, then the reference's 2×2. */}
        <div className="flex flex-col justify-center gap-10">
          <Reveal delay={0.1}>
            <div className="flex flex-col">
              <span className="num text-7xl font-semibold leading-none tracking-tight text-fg sm:text-8xl">
                <Counter value={hero.value} duration={1.6} />
              </span>
              <span className="mt-2 text-[12.5px] text-fg-subtle">{hero.label}</span>
            </div>
          </Reveal>

          <Stagger className="grid grid-cols-2 gap-x-8 gap-y-8" step={0.09}>
            {secondary.map((stat, index) => (
              <StaggerItem key={stat.label}>
                <BigStat value={stat.value} label={stat.label} index={index} accent={stat.value === 9} />
              </StaggerItem>
            ))}
          </Stagger>

          {/* The two honesty notes, compressed to a single quiet line each. */}
          <Reveal delay={0.15}>
            <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
              <p className="bg-surface p-4 text-[11.5px] leading-snug text-fg-muted">
                {t("correctnessBody")}
              </p>
              <p className="bg-surface p-4 text-[11.5px] leading-snug text-fg-muted">
                {t("notHereBody")}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
