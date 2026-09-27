"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { useTranslations } from "next-intl";
import { Factory, Layers, Microscope, Tractor } from "@/components/ui/icon";
import { useContent } from "@/lib/use-content";

const icons = [Factory, Tractor, Microscope, Layers];

const rows = [
  { key: "canTellUs" as const, field: "can" as const },
  { key: "mightBeMissing" as const, field: "gap" as const },
  { key: "getAnyway" as const, field: "help" as const },
];

export function Personas() {
  const t = useTranslations("Personas");
  const { personas } = useContent();
  return (
    <Section id="personas" className="border-y border-line bg-bg-subtle">
      <SectionHeading eyebrow={t("eyebrow")} title={personas.heading} lede={personas.lede} />

      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2" step={0.09}>
        {personas.items.map((persona, index) => {
          const Icon = icons[index % icons.length];
          return (
            <StaggerItem key={persona.who}>
              <div className="group/p flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors duration-300 hover:border-line-strong sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-fg-muted transition-[color,transform] duration-400 ease-fluid group-hover/p:scale-105 group-hover/p:text-accent">
                    <Icon size={15} />
                  </span>
                  <h3 className="text-base font-semibold tracking-tight text-fg">{persona.who}</h3>
                </div>

                <dl className="mt-5 flex flex-col divide-y divide-line">
                  {rows.map((row) => (
                    <div key={row.key} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-3">
                      <dt className="text-[11px] leading-snug tracking-wide text-fg-subtle uppercase">
                        {t(row.key)}
                      </dt>
                      <dd className="text-[13px] leading-relaxed text-fg-muted">
                        {persona[row.field]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>

      <p className="mt-6 text-[13px] leading-relaxed text-fg-subtle">
        {t("footerNote")}
      </p>
    </Section>
  );
}
