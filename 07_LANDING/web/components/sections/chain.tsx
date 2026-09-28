"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Info } from "@/components/ui/icon";
import { EngineVideoSimulator } from "@/components/EngineVideoSimulator";
import { useContent } from "@/lib/use-content";

export function Chain() {
  const t = useTranslations("Chain");
  const { chain } = useContent();

  return (
    <Section id="how" tone="accent-tint">
      <SectionHeading eyebrow={t("eyebrow")} title={chain.heading} lede={chain.lede} />

      {/* The four steps, played rather than listed. The step copy lives inside the
          simulator's cards, so the section says the same thing it used to. */}
      <Reveal className="mt-10 sm:mt-12">
        <EngineVideoSimulator />
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-10 flex gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-accent">
            <Info size={14} />
          </span>
          <p className="text-sm leading-snug text-fg-muted">
            <span className="font-medium text-fg">{t("whyStepTwoMatters")}</span>
            {chain.gapNote}
          </p>
        </div>
      </Reveal>

      <Container className="px-0">
        <p className="mt-6 text-[13px] text-fg-subtle">
          {t("footerNote")}
        </p>
      </Container>
    </Section>
  );
}
