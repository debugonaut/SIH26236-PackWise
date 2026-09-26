"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { Ban, CircleCheck, RefreshCw, ShieldAlert } from "@/components/ui/icon";
import { refusal } from "@/lib/content";
import { cn } from "@/lib/utils";

const toneMap = {
  ok: "border-ok/30 bg-ok-soft/50 text-ok",
  refuse: "border-refuse/30 bg-refuse-soft/50 text-refuse",
  error: "border-error/30 bg-error-soft/50 text-error",
} as const;

export function Refusal() {
  return (
    <Section id="refusal">
      <SectionHeading
        eyebrow="07 · Saying no"
        title={refusal.heading}
        lede={refusal.lede}
      />

      <Reveal className="mt-8">
        <p className="max-w-3xl border-l-2 border-accent pl-5 text-xl leading-snug font-semibold tracking-tight text-fg sm:text-2xl">
          {refusal.claim}
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <Reveal>
          <div className="rounded-2xl border border-error/25 bg-surface p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full border border-error/35 bg-error-soft text-error">
                <Ban size={13} />
              </span>
              <span className="num text-[11px] tracking-[0.14em] text-error uppercase">
                What most tools return
              </span>
            </div>
            <pre className="num mt-4 overflow-x-auto rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-[12px] text-fg-muted">
              <code>{refusal.bad.code}</code>
            </pre>
            <p className="mt-3 text-[12.5px] text-fg-subtle">{refusal.bad.note}</p>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="rounded-2xl border border-line-strong bg-surface-2 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-7 place-items-center rounded-full border border-refuse/35 bg-refuse-soft text-refuse">
                <ShieldAlert size={13} />
              </span>
              <span className="num text-[11px] tracking-[0.14em] text-refuse uppercase">
                What this system returns
              </span>
              <Badge tone="refuse" className="ml-auto">
                {refusal.good.status}
              </Badge>
            </div>

            <Stagger className="mt-5 flex flex-col" step={0.07}>
              {refusal.good.fields.map((field, index) => (
                <StaggerItem key={field.key}>
                  <div
                    className={cn(
                      "grid gap-1 py-3.5 sm:grid-cols-[9.5rem_1fr] sm:gap-4",
                      index !== refusal.good.fields.length - 1 && "border-b border-line",
                    )}
                  >
                    <span className="text-[11.5px] leading-snug tracking-wide text-fg-subtle uppercase">
                      {field.key}
                    </span>
                    <span className="text-[13px] leading-relaxed text-fg">{field.value}</span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </div>

      <div className="mt-14">
        <Reveal>
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            Every possible outcome
          </p>
        </Reveal>
        <Stagger className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3" step={0.05}>
          {refusal.states.map((state) => (
            <StaggerItem key={state.code}>
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className={cn(
                  "flex h-full items-center gap-3 rounded-xl border px-3.5 py-3",
                  toneMap[state.kind as keyof typeof toneMap],
                )}
              >
                <span className="num text-[12px] font-semibold">{state.code}</span>
                <span className="text-[12.5px] leading-snug text-fg-muted">{state.label}</span>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal delay={0.1}>
          <p className="mt-4 text-[12.5px] text-fg-subtle">
            A refusal is a successful response, not a failed request. Six of these are refusals and
            three are input errors, and they are handled differently on purpose.
          </p>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {refusal.why.map((reason, index) => (
          <Reveal key={reason} delay={index * 0.1}>
            <div className="flex h-full items-start gap-3.5 rounded-2xl border border-line bg-surface p-5">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-accent">
                {index === 0 ? <CircleCheck size={14} /> : <RefreshCw size={14} />}
              </span>
              <p className="text-[13px] leading-relaxed text-fg-muted">{reason}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
