"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
} from "@/components/ui/compare-slider";

export function Problem() {
  const t = useTranslations("Problem");
  return (
    <Section id="problem" tone="base" className="py-7 sm:py-9 lg:py-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16">
        {/* Left Column: Universally Left-Aligned Heading + Stats */}
        <div className="flex flex-col justify-center">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            lede={t("lede")}
            align="left"
          />

          {/* Understated Metrics Strip - Clean & Viewport-Calibrated */}
          <Reveal delay={0.12} className="mt-6 sm:mt-8">
            <div className="grid grid-cols-1 divide-y divide-line rounded-2xl border border-line bg-surface/90 sm:grid-cols-3 sm:divide-y-0 sm:divide-x text-center shadow-xs">
              <div className="px-3.5 py-3 sm:py-3.5">
                <p className="num text-xl font-semibold tracking-tight text-fg sm:text-2xl">{t("stat1Value")}</p>
                <p className="mt-1 text-[11px] leading-snug text-fg-muted font-normal">{t("stat1Label")}</p>
              </div>
              <div className="px-3.5 py-3 sm:py-3.5">
                <p className="num text-xl font-semibold tracking-tight text-fg sm:text-2xl">{t("stat2Value")}</p>
                <p className="mt-1 text-[11px] leading-snug text-fg-muted font-normal">{t("stat2Label")}</p>
              </div>
              <div className="px-3.5 py-3 sm:py-3.5">
                <p className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">{t("stat3Value")}</p>
                <p className="mt-1 text-[11px] leading-snug text-fg-muted font-normal">{t("stat3Label")}</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Full Square Comparison Slider */}
        <Reveal delay={0.08} className="w-full">
          <div className="relative aspect-square w-full rounded-2xl sm:rounded-3xl border border-line bg-surface p-1.5 sm:p-2.5 shadow-xl sm:shadow-2xl overflow-hidden">
            {/* Clean neutral floating labels for before / after */}
            <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-30">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-md shadow-sm">
                <span className="font-semibold text-white">{t("standardLabel")}</span>
                <span className="text-white/40">·</span>
                <span>{t("ldpeDay4")}</span>
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-3 right-3 sm:bottom-auto sm:top-4 sm:right-4 z-30">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-md shadow-sm">
                <span className="font-semibold text-white">{t("engineeredLabel")}</span>
                <span className="text-white/40">·</span>
                <span>{t("bioBarrierDay28")}</span>
              </span>
            </div>

            <CompareSlider
              defaultValue={50}
              aria-label={`${t("standardLabel")} ${t("ldpeDay4")} — ${t("engineeredLabel")} ${t("bioBarrierDay28")}`}
              className="h-full w-full rounded-xl sm:rounded-2xl"
            >
              <CompareSliderBefore>
                <img
                  src="/images/spoilage-before.jpg"
                  alt={t("beforeAlt")}
                  draggable={false}
                  className="size-full object-cover object-center"
                />
              </CompareSliderBefore>
              <CompareSliderAfter>
                <img
                  src="/images/preservation-after.jpg"
                  alt={t("afterAlt")}
                  draggable={false}
                  className="size-full object-cover object-center"
                />
              </CompareSliderAfter>
              <CompareSliderHandle />
            </CompareSlider>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

