"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Card, Container, Section, SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";
import { Counter } from "@/components/ui/counter";
import { ArrowRight, Droplets, Wind } from "@/components/ui/icon";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";
import { cn } from "@/lib/utils";

/** Logarithmic, so a 68× margin and a 6× margin are both legible. Labelled as such. */
function scaleFor(ratio: number) {
  const max = Math.log(100);
  return Math.min(100, (Math.log(Math.max(ratio, 1.02)) / max) * 100);
}

/**
 * The oxygen walkthrough. Labels come from `Example.oxygenSteps.<n>` so the
 * sentence is translated; the measurements themselves never are.
 */
const oxygenTrail = [
  { value: "1.58", unit: "cm³" },
  { value: "86", unit: "days" },
  { value: "0.96", unit: "cm³/m²/day" },
  { value: "186", unit: "days" },
];

export function Example() {
  const t = useTranslations("Example");
  const { arithmetic } = useContent();
  const rows = arithmetic.verdict.rows.map((row) => ({
    ...row,
    ratio: row.wvtr / arithmetic.verdict.required,
  }));

  return (
    <Section id="example" tone="accent-tint">
      <SectionHeading
        eyebrow={t("eyebrow")}
        title={arithmetic.heading}
        lede={arithmetic.lede}
      />

      <Reveal className="mt-8">
        <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2">
          <Droplets size={13} className="text-accent" />
          <span className="num text-[11px] tracking-[0.1em] text-fg-muted">{arithmetic.product}</span>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        {/* The arithmetic */}
        <Parallax speed={18}>
          <Reveal>
            <Card className="bg-surface-2">
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {t("formulaLabel")}
              </p>
              <p className="num mt-3 rounded-xl border border-line bg-surface px-3.5 py-3 text-[12.5px] leading-relaxed text-fg">
                {arithmetic.formula}
              </p>

              <ul className="mt-5 flex flex-col">
                {arithmetic.steps.map((step, index) => {
                  const emphasis = "emphasis" in step && step.emphasis;
                  return (
                    <li
                      key={step.label}
                      className={cn(
                        "flex items-start justify-between gap-4 py-3",
                        index !== arithmetic.steps.length - 1 && "border-b border-line",
                      )}
                    >
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span
                          className={cn(
                            "text-[13px] leading-snug",
                            emphasis ? "font-medium text-fg" : "text-fg-muted",
                          )}
                        >
                          {step.label}
                        </span>
                        <span className="num text-[11px] text-fg-subtle">{step.work}</span>
                      </span>
                      <span className="flex shrink-0 items-baseline gap-1.5">
                        <span
                          className={cn(
                            "num",
                            emphasis
                              ? "text-xl font-semibold text-accent"
                              : "text-sm font-medium text-fg",
                          )}
                        >
                          {step.value}
                        </span>
                        <span className="num text-[10px] text-fg-subtle">{step.unit}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </Reveal>
        </Parallax>

        {/* The verdict */}
        <div className="flex flex-col gap-6">
          <Reveal delay={0.1}>
            <h3 className="text-base font-semibold tracking-tight text-fg sm:text-lg">
              {arithmetic.verdict.heading}
            </h3>
            <p className="mt-1.5 text-[13px] text-fg-subtle">
              {t("requirementIs")}{" "}
              <span className="num text-fg">{arithmetic.verdict.required} g/m²/day</span>. {t("barLengthNote")}
            </p>
          </Reveal>

          <Stagger className="flex flex-col gap-3" step={0.09}>
            {rows.map((row) => (
              <StaggerItem key={row.film}>
                <div className="rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 hover:border-line-strong">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="num text-sm font-semibold text-fg">{row.film}</span>
                      {"range" in row && row.range ? (
                        <Badge tone="neutral" className="px-2 py-0.5 text-[10px]">
                          {t("vendorRange")}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="num text-[13px] text-fg-muted">
                        {row.wvtr.toFixed(row.film === "PET" ? 1 : 2)}
                      </span>
                      <Badge tone="error" className="px-2 py-0.5 text-[10px]">
                        {row.margin}
                      </Badge>
                    </div>
                  </div>

                  <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-error/70"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${scaleFor(row.ratio)}%` }}
                      viewport={{ once: true, margin: "-10%" }}
                      transition={{ duration: 1.1, ease: [0.32, 0.72, 0, 1], delay: 0.15 }}
                    />
                    <span
                      aria-hidden
                      className="absolute inset-y-[-4px] left-0 w-px bg-accent"
                      title={t("requirementLabel")}
                    />
                  </div>

                  <div className="num mt-2 flex items-center justify-between text-[10px] text-fg-subtle">
                    <span>{t("requirementAtMost", { value: arithmetic.verdict.required })}</span>
                    <span>{row.conditions}</span>
                  </div>
                  {"note" in row && row.note ? (
                    <p className="mt-2 text-[11px] text-fg-subtle">{row.note}</p>
                  ) : null}
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal delay={0.2}>
            <p className="border-l-2 border-accent pl-4 text-sm leading-relaxed font-medium text-fg sm:text-base">
              {arithmetic.verdict.punchline}
            </p>
          </Reveal>
        </div>
      </div>

      {/* The same arithmetic run for oxygen instead of moisture. */}
      <Reveal delay={0.1} className="mt-16">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full border border-line bg-surface-2 text-accent">
              <Wind size={13} />
            </span>
            <h3 className="text-sm font-semibold text-fg sm:text-base">
              {t("oxygenTitle")}
            </h3>
          </div>
          <div className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
            {oxygenTrail.map((item, index) => (
              <div key={item.value} className="relative bg-surface p-4">
                <span className="num text-[10px] tracking-[0.14em] text-fg-subtle uppercase">
                  {t("step")} {index + 1}
                </span>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="num text-xl font-semibold text-fg">
                    <Counter value={Number(item.value)} decimals={item.value.includes(".") ? 2 : 0} />
                  </span>
                  <span className="num text-[10px] text-fg-subtle">
                    {item.unit === "days" ? t("days") : item.unit}
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-snug text-fg-muted">
                  {t(`oxygenSteps.${index}`)}
                </p>
                {index < oxygenTrail.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute top-1/2 -right-2 z-10 hidden size-4 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-fg-subtle sm:grid"
                  >
                    <ArrowRight size={9} />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-3xl text-[13px] leading-relaxed text-fg-muted">
            {t("oxygenDisclaimer")}
          </p>
        </div>
      </Reveal>

      <Container className="px-0">
        <p className="mt-6 text-[13px] text-fg-subtle">
          {t("closingNote")}
        </p>
      </Container>
    </Section>
  );
}
