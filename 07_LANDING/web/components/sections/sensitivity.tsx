"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { Activity, ArrowDown, TriangleAlert } from "@/components/ui/icon";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";
import { cn } from "@/lib/utils";
import { ENTER, FLUID } from "@/components/ui/reveal";

export function Sensitivity() {
  const t = useTranslations("Sensitivity");
  const { sensitivity } = useContent();
  const [delta, setDelta] = React.useState(0);
  const flipped = delta <= -sensitivity.criticality;
  const winner = flipped ? sensitivity.flipped : sensitivity.baseline;

  // Position of the flip point on the slider track.
  const min = -30;
  const max = 30;
  const flipPct = ((-sensitivity.criticality - min) / (max - min)) * 100;
  const valuePct = ((delta - min) / (max - min)) * 100;

  return (
    <Section id="sensitivity" className="border-y border-line bg-bg-subtle">
      <SectionHeading
        eyebrow={t("eyebrow")}
        title={sensitivity.heading}
        lede={sensitivity.lede}
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <Reveal>
          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {t("weightLabel")}
              </span>
              <Badge tone={flipped ? "refuse" : "neutral"}>
                {delta > 0 ? "+" : ""}
                {delta.toFixed(0)}%
              </Badge>
            </div>

            <div className="relative mt-6">
              <div aria-hidden className="relative h-1.5 rounded-full bg-surface-3">
                <div
                  className="absolute top-0 left-0 h-full rounded-full bg-accent transition-[width] duration-100"
                  style={{ width: `${valuePct}%` }}
                />
                {/* The flip point. */}
                <span
                  aria-hidden
                  className="absolute -top-1.5 h-4.5 w-px bg-refuse"
                  style={{ left: `${flipPct}%` }}
                />
              </div>
              <span
                aria-hidden
                className="num absolute -top-7 -translate-x-1/2 text-[10px] text-refuse"
                style={{ left: `${flipPct}%` }}
              >
                flips here
              </span>
              <input
                type="range"
                min={min}
                max={max}
                step={0.5}
                value={delta}
                aria-label="Change the weight given to water vapour resistance"
                onChange={(event) => setDelta(Number(event.target.value))}
                className="absolute inset-x-0 -top-2 h-6 w-full cursor-grab appearance-none bg-transparent active:cursor-grabbing [&::-moz-range-thumb]:size-4.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-bg [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-bg [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110"
              />
            </div>

            <div className="num mt-8 flex items-center justify-between text-[10px] text-fg-subtle">
              <span>less weight on moisture</span>
              <span>more weight on moisture</span>
            </div>

            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-surface-2 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-accent">
                <Activity size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="num text-[10px] tracking-[0.16em] text-fg-subtle uppercase">
                  {t("topRanked")}
                </span>
                <div className="mt-0.5 flex items-center gap-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={winner}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.28, ease: ENTER }}
                      className="num text-2xl font-semibold tracking-tight text-fg"
                    >
                      {winner}
                    </motion.span>
                  </AnimatePresence>
                  {flipped ? (
                    <Badge tone="refuse" icon={<TriangleAlert size={11} />}>
                      changed
                    </Badge>
                  ) : (
                    <Badge tone="ok">{t("stable")}</Badge>
                  )}
                </div>
              </div>
              <ArrowDown className="shrink-0 text-fg-subtle" />
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-refuse/25 bg-refuse-soft p-3.5">
              <TriangleAlert size={14} className="mt-0.5 shrink-0 text-refuse" />
              <p className="text-[12.5px] leading-relaxed text-fg-muted">
                Reducing the water vapour weight by{" "}
                <span className="num font-medium text-refuse">
                  {sensitivity.criticality}%
                </span>{" "}
                flips the top pick from {sensitivity.baseline} to {sensitivity.flipped}. The system
                returns this figure on every recommendation.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col gap-6">
          <Reveal delay={0.1}>
            <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {t("fourMethods")}
              </p>
              <ul className="mt-4 flex flex-col divide-y divide-line overflow-hidden rounded-xl border border-line">
                {sensitivity.methods.map((method, index) => (
                  <motion.li
                    key={method.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-12%" }}
                    transition={{ duration: 0.5, ease: FLUID, delay: index * 0.07 }}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5",
                      method.dissent && "bg-refuse-soft/40",
                      "aggregated" in method && method.aggregated && "bg-accent-soft/40",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="num text-[12.5px] text-fg-muted">{method.name}</span>
                      {method.dissent ? (
                        <Badge tone="refuse" className="px-2 py-0.5 text-[10px]">
                          disagrees
                        </Badge>
                      ) : null}
                      {"aggregated" in method && method.aggregated ? (
                        <Badge tone="accent" className="px-2 py-0.5 text-[10px]">
                          final
                        </Badge>
                      ) : null}
                    </span>
                    <span className="num text-[13px] font-medium text-fg">{method.top}</span>
                  </motion.li>
                ))}
              </ul>
              <p className="mt-4 text-[12.5px] leading-relaxed text-fg-muted">
                {sensitivity.note}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {t("whichInput")}
              </p>
              <ol className="mt-4 flex flex-col gap-2.5">
                {sensitivity.order.map((criterion, index) => (
                  <li key={criterion} className="flex items-center gap-3">
                    <span className="num w-4 shrink-0 text-[10px] text-fg-subtle">{index + 1}</span>
                    <span className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                      <motion.span
                        className={cn("h-full rounded-full", index === 0 ? "bg-accent" : "bg-line-strong")}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${100 - index * 12}%` }}
                        viewport={{ once: true, margin: "-10%" }}
                        transition={{ duration: 0.9, ease: FLUID, delay: index * 0.06 }}
                      />
                    </span>
                    <span
                      className={cn(
                        "w-44 shrink-0 text-right text-[11.5px] sm:w-56",
                        index === 0 ? "font-medium text-accent" : "text-fg-muted",
                      )}
                    >
                      {criterion}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t border-line pt-4 text-[12.5px] leading-relaxed text-fg-muted">
                <span className="font-medium text-fg">{sensitivity.survival.heading} </span>
                {sensitivity.survival.body}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
