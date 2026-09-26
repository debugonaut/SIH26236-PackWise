"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { CircleCheck, Info, XCircle } from "@/components/ui/icon";
import { limits } from "@/lib/content";

export function Limits() {
  return (
    <Section id="limits" className="border-t border-line">
      <SectionHeading eyebrow="10 · Limits" title={limits.heading} lede={limits.lede} />

      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-2xl border border-ok/25 bg-surface p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full border border-ok/35 bg-ok-soft text-ok">
                <CircleCheck size={13} />
              </span>
              <span className="num text-[11px] tracking-[0.14em] text-ok uppercase">
                What we claim
              </span>
            </div>
            <ul className="mt-5 flex flex-col gap-3.5">
              {limits.claimed.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CircleCheck size={14} className="mt-0.5 shrink-0 text-ok" />
                  <span className="text-[13px] leading-relaxed text-fg-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="h-full rounded-2xl border border-line-strong bg-surface-2 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full border border-line bg-surface text-fg-muted">
                <XCircle size={13} />
              </span>
              <span className="num text-[11px] tracking-[0.14em] text-fg-muted uppercase">
                What we do not claim
              </span>
            </div>
            <ul className="mt-5 flex flex-col gap-3.5">
              {limits.notClaimed.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <XCircle size={14} className="mt-0.5 shrink-0 text-fg-subtle" />
                  <span className="text-[13px] leading-relaxed text-fg-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <div className="mt-14">
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
              The nine limits, itemised
            </p>
            <p className="text-[12px] text-fg-subtle">
              Every one of these is stated in the output, at the point of use.
            </p>
          </div>
        </Reveal>

        <Stagger
          className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3"
          step={0.045}
        >
          {limits.items.map((limit) => (
            <StaggerItem key={limit.id} className="bg-surface">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="flex h-full flex-col gap-2 p-5"
              >
                <span className="num text-[10px] tracking-[0.16em] text-refuse uppercase">
                  {limit.id}
                </span>
                <p className="text-[13.5px] leading-snug font-medium text-fg">{limit.title}</p>
                <p className="text-[12px] leading-relaxed text-fg-subtle">{limit.plain}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <Reveal delay={0.1}>
        <div className="mt-8 flex items-start gap-4 rounded-2xl border border-line-strong bg-surface-2 p-5 sm:p-6">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-refuse">
            <Info size={14} />
          </span>
          <div>
            <p className="text-sm leading-relaxed font-medium text-fg">{limits.disclaimer}</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle">
              A demonstration that refuses correctly on an unsupported commodity is more convincing
              than one that answers everywhere.
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
