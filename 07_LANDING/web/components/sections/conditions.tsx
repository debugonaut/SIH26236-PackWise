"use client";

import * as React from "react";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Droplets, Thermometer } from "@/components/ui/icon";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";

export function Conditions() {
  const t = useTranslations("Conditions");
  const { conditions } = useContent();
  return (
    <Section id="conditions" tone="accent-tint">
      <SectionHeading
        eyebrow={t("eyebrow")}
        title={conditions.heading}
        lede={conditions.lede}
      />

      <Reveal className="mt-12">
        <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
          {conditions.pair.label}
        </p>

        {/* The two cards — same film, different conditions, 4.2x apart. */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {/* Indian standard */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <div>
              <span className="num text-[11px] tracking-[0.16em] text-accent uppercase">
                {conditions.pair.left.condition}
              </span>
              <p className="mt-3 text-sm text-fg-muted">{conditions.pair.left.note}</p>
            </div>
            <div className="mt-8 flex items-baseline gap-2">
              <span className="num text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
                {conditions.pair.left.value}
              </span>
              <span className="text-xs text-fg-subtle">{t("unit")}</span>
              <span className="ml-auto rounded-md bg-accent-subtle px-2 py-0.5 text-[11px] font-medium text-accent">
                {t("higher")}
              </span>
            </div>
          </div>

          {/* Temperate standard */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <div>
              <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {conditions.pair.right.condition}
              </span>
              <p className="mt-3 text-sm text-fg-muted">{conditions.pair.right.note}</p>
            </div>
            <div className="mt-8 flex items-baseline gap-2">
              <span className="num text-4xl font-semibold tracking-tight text-fg-muted sm:text-5xl">
                {conditions.pair.right.value}
              </span>
              <span className="text-xs text-fg-subtle">{t("unit")}</span>
              <span className="ml-auto rounded-md border border-line px-2 py-0.5 text-[11px] text-fg-subtle">
                {t("lower")}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[12px] text-fg-subtle">
          Same BOPP film (20 µm). Left: 38 °C / 90 % RH (IS 1060). Right: 23 °C / 85 % RH (ASTM
          E96). Ratio: 4.2×.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Reveal>
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            {t("whereFrom")}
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
            <p className="text-sm leading-snug text-fg sm:text-base">{conditions.conclusion}</p>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
              {[t("tags.0"), t("tags.1"), t("tags.2"), t("tags.3")].map((label) => (
                <span
                  key={label}
                  className="num rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-fg-muted"
                >
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-fg-subtle">
              {t("tagsNote")}
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
