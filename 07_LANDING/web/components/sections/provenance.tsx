"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { FileText, Hash, ListChecks, Scroll, ShieldCheck } from "@/components/ui/icon";
import { provenance } from "@/lib/content";

const levelIcons = [Hash, FileText, ListChecks, ShieldCheck, Scroll];

export function Provenance() {
  return (
    <Section id="provenance">
      <SectionHeading
        eyebrow="05 · Where the numbers come from"
        title={provenance.heading}
        lede={provenance.lede}
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <ol className="relative flex flex-col">
          {/* The rail. Each step hangs off it, so the descent reads visually. */}
          <span
            aria-hidden
            className="absolute top-3 bottom-3 left-5.5 w-px bg-gradient-to-b from-accent/45 via-line to-line"
          />
          {provenance.chain.map((link, index) => {
            const Icon = levelIcons[index % levelIcons.length];
            return (
              <li key={link.level} className="relative pb-4 pl-14 last:pb-0">
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-18%" }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: index * 0.09 }}
                  className="absolute top-0 left-0 grid size-11 place-items-center rounded-full border border-line bg-surface text-fg-muted"
                >
                  <Icon size={15} />
                </motion.span>
                <Reveal delay={index * 0.06}>
                  <div className="rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 hover:border-line-strong sm:p-5">
                    <div className="flex items-center gap-2">
                      <span className="num text-[10px] tracking-[0.16em] text-fg-subtle uppercase">
                        Level {index + 1}
                      </span>
                      {index === 0 ? (
                        <Badge tone="accent" className="px-2 py-0.5 text-[10px]">
                          what you see
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-fg">{link.level}</p>
                    <p className="num mt-2 text-[11.5px] leading-relaxed text-fg-muted">
                      {link.detail}
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-col gap-6 lg:sticky lg:top-28">
          <Reveal delay={0.1}>
            <div className="rounded-2xl border border-line-strong bg-surface-2 p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-fg sm:text-base">{provenance.rule}</p>
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                How each input is labelled
              </p>
              <ul className="mt-4 flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {provenance.badges.map((badge) => (
                  <li key={badge.label} className="flex items-start gap-3 p-4">
                    <Badge
                      tone={
                        badge.tone === "ok" ? "ok" : badge.tone === "refuse" ? "refuse" : "neutral"
                      }
                      className="shrink-0"
                    >
                      {badge.label}
                    </Badge>
                    <span className="text-[12.5px] leading-snug text-fg-muted">{badge.plain}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] leading-relaxed text-fg-subtle">
                A measurement and an estimate never look alike in an answer. That distinction is the
                whole reason the labelling exists.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
