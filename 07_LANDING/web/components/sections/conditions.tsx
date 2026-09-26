"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { Thermometer, Droplets } from "@/components/ui/icon";
import { conditions } from "@/lib/content";

export function Conditions() {
  return (
    <Section id="conditions" className="border-y border-line bg-bg-subtle">
      <SectionHeading
        eyebrow="04 · Why conditions matter"
        title={conditions.heading}
        lede={conditions.lede}
      />

      <Reveal className="mt-12">
        <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
          {conditions.pair.label}
        </p>
      </Reveal>

      <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
        {[
          { data: conditions.pair.a, tone: "error" as const, tag: "Higher" },
          { data: conditions.pair.b, tone: "neutral" as const, tag: "Lower" },
        ].map(({ data, tone, tag }, index) => (
          <React.Fragment key={data.condition}>
            <Reveal delay={index * 0.12}>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div>
                  <span
                    className={
                      tone === "error"
                        ? "num rounded-full border border-error/35 bg-error-soft px-2.5 py-1 text-[10px] tracking-[0.14em] text-error uppercase"
                        : "num rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] tracking-[0.14em] text-fg-subtle uppercase"
                    }
                  >
                    {tag} reported value
                  </span>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="num text-4xl font-semibold tracking-tight text-fg">
                      <Counter value={data.value} decimals={2} />
                    </span>
                    <span className="num text-xs text-fg-subtle">g/m²/day</span>
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-1.5 border-t border-line pt-4">
                  <span className="text-[13px] text-fg-muted">{data.source}</span>
                  <span className="num text-[11px] text-fg-subtle">{data.condition}</span>
                </div>
              </div>
            </Reveal>

            {index === 0 ? (
              <div className="flex items-center justify-center py-2 lg:py-0">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-20%" }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                  className="relative flex items-center gap-3 rounded-full border border-refuse/35 bg-refuse-soft px-4 py-2 lg:flex-col lg:gap-2 lg:px-3 lg:py-4"
                >
                  <span className="hidden w-px flex-1 bg-refuse/30 lg:block lg:h-6" />
                  <span className="num text-lg font-semibold text-refuse">
                    {conditions.pair.ratio}
                  </span>
                  <span className="hidden w-px flex-1 bg-refuse/30 lg:block lg:h-6" />
                </motion.div>
              </div>
            ) : null}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Reveal>
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            Where the difference comes from
          </p>
          <Stagger className="mt-4 flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {conditions.causes.map((cause, index) => (
              <StaggerItem key={cause.label}>
                <div className="flex items-start gap-4 p-4 sm:p-5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-fg-muted">
                    {index === 0 ? <Droplets size={14} /> : <Thermometer size={14} />}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[13px] font-medium text-fg">{cause.label}</span>
                      <span className="num shrink-0 text-sm font-semibold text-refuse">
                        {cause.value}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-fg-subtle">{cause.plain}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="rounded-2xl border border-line-strong bg-surface-2 p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-fg sm:text-base">{conditions.conclusion}</p>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
              {["temperature", "relative humidity", "driving force", "test method"].map((label) => (
                <span
                  key={label}
                  className="num rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-fg-muted"
                >
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-fg-subtle">
              These four travel with every value in the database, as required fields. A value without
              them is rejected rather than stored.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
