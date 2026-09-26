"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Accordion } from "@/components/ui/accordion";
import { HelpCircle } from "@/components/ui/icon";
import { faq, glossary } from "@/lib/content";

export function Questions() {
  const items = faq.items.map((item) => ({ q: item.q, a: item.a }));

  return (
    <Section id="questions" className="border-t border-line">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <SectionHeading eyebrow="11 · Questions" title={faq.heading} lede="The eight we expect most often, answered in the same words we would use on a stand." />

          <Reveal delay={0.15} className="mt-8">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-full border border-line bg-surface-2 text-accent">
                  <HelpCircle size={13} />
                </span>
                <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                  Plain words for the jargon
                </span>
              </div>
              <dl className="mt-4 flex flex-col divide-y divide-line">
                {glossary.slice(0, 7).map((term) => (
                  <div key={term.term} className="grid gap-1 py-2.5 sm:grid-cols-[4.5rem_1fr] sm:gap-3">
                    <dt className="num text-[11.5px] font-medium text-accent">{term.term}</dt>
                    <dd className="text-[12px] leading-snug text-fg-muted">{term.plain}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>

        <Stagger step={0.06}>
          <StaggerItem>
            <Accordion items={items} defaultOpen={0} />
          </StaggerItem>
        </Stagger>
      </div>
    </Section>
  );
}
