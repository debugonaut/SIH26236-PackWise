"use client";

import * as React from "react";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Parallax } from "@/components/ui/parallax";
import { GridBackdrop } from "@/components/effects/backdrop";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";

export function Coverage() {
  const t = useTranslations("Coverage");
  const { coverage } = useContent();
  return (
    <Section id="evidence" className="overflow-hidden">
      <GridBackdrop size={44} />

      <div className="relative flex flex-col">
      <SectionHeading
        eyebrow={t("eyebrow")}
        title={coverage.heading}
        lede={coverage.lede}
      />

      {/* Stats row with a gentle parallax float on scroll. */}
      <Parallax offset={24} className="mt-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {coverage.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col bg-surface p-5 sm:p-6">
              <span className="num text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                {stat.value}
              </span>
              <span className="mt-1.5 text-xs text-fg-muted">{stat.label}</span>
              {"note" in stat && stat.note ? (
                <span className="mt-3 text-[11px] text-fg-subtle">{stat.note}</span>
              ) : null}
            </div>
          ))}
        </div>
      </Parallax>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            {t("correctnessLabel")}
          </p>
          <p className="mt-3 text-[13px] leading-snug text-fg-muted">
            {t("correctnessBody")}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            {t("notHereLabel")}
          </p>
          <p className="mt-3 text-[13px] leading-snug text-fg-muted">
            {t("notHereBody")}
          </p>
        </div>
      </div>
      </div>
    </Section>
  );
}
