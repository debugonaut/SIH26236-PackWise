"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { useSectionProgress } from "@/components/ui/parallax";
import { Info } from "@/components/ui/icon";
import { useContent } from "@/lib/use-content";

export function Chain() {
  const { ref, progress } = useSectionProgress<HTMLDivElement>();
  const t = useTranslations("Chain");
  const { chain } = useContent();

  return (
    <Section id="how" className="border-y border-line bg-bg-subtle">
      <SectionHeading eyebrow={t("eyebrow")} title={chain.heading} lede={chain.lede} />

      <div ref={ref} className="relative mt-16">
        {/* Desktop connector: draws itself as the section is read. */}
        <div aria-hidden className="absolute top-5 right-0 left-0 hidden h-px bg-line lg:block">
          <motion.div
            className="h-full origin-left bg-accent"
            style={{ scaleX: progress }}
          />
        </div>
        {/* Mobile connector. */}
        <div aria-hidden className="absolute top-0 bottom-0 left-5.5 w-px bg-line lg:hidden">
          <motion.div className="h-full w-full origin-top bg-accent" style={{ scaleY: progress }} />
        </div>

        <ol className="grid gap-10 lg:grid-cols-4 lg:gap-8">
          {chain.steps.map((step, index) => (
            <li key={step.n} className="relative flex flex-col pl-16 lg:pl-0">
              <motion.span
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
                className="num absolute top-0 left-0 grid size-11 place-items-center rounded-full border border-line bg-surface text-[13px] font-medium text-fg lg:relative lg:mb-6"
              >
                {step.n}
              </motion.span>
              <Reveal delay={index * 0.08} className="flex flex-1 flex-col">
                <h3 className="text-base font-semibold tracking-tight text-fg sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{step.plain}</p>
                {"mono" in step && step.mono ? (
                  <p className="num mt-auto rounded-lg border border-line bg-surface px-3 py-2 pt-2 text-[11px] tracking-wide text-fg-subtle lg:mt-6">
                    {step.mono}
                  </p>
                ) : null}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <Reveal delay={0.1}>
        <div className="mt-14 flex gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-accent">
            <Info size={14} />
          </span>
          <p className="text-sm leading-relaxed text-fg-muted">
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
