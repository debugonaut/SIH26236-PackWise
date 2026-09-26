"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Compare } from "@/components/ui/compare";

export function Problem() {
  return (
    <Section id="problem" tone="subtle" className="py-7 sm:py-9 lg:py-11">
      {/* Universally Viewport-Calibrated Heading */}
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeading
          eyebrow="01 · The Problem"
          title="Packaging is chosen by guesswork. Food rots in transit."
          lede="When barrier permeability doesn't match food respiration, moisture and oxygen destroy shelf life in days."
          align="center"
        />
      </div>

      {/* Centered Compare Slider with Exact Matched Scale */}
      <Reveal delay={0.08} className="mt-5 sm:mt-6">
        <div className="mx-auto max-w-3xl">
          <div className="relative rounded-2xl border border-line bg-surface p-1.5 sm:p-2.5 shadow-xl">
            {/* Subtle floating labels for before / after */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-30">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-black/85 px-2 sm:px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-medium text-red-300 backdrop-blur-md shadow-sm">
                <span className="size-1.5 rounded-full bg-red-400" />
                <span><span className="hidden xs:inline sm:inline">Standard </span>25µ LDPE · Day 4</span>
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-auto sm:top-4 sm:right-4 z-30">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-black/85 px-2 sm:px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-medium text-emerald-300 backdrop-blur-md shadow-sm">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span><span className="hidden xs:inline sm:inline">Engineered </span>Bio-Barrier · Day 28</span>
              </span>
            </div>

            <div className="overflow-hidden rounded-xl">
              <Compare
                firstImage="/images/spoilage-before.jpg"
                secondImage="/images/preservation-after.jpg"
                firstImageClassName="object-cover w-full h-full"
                secondImageClassname="object-cover w-full h-full"
                className="h-[220px] sm:h-[260px] md:h-[290px] w-full rounded-xl"
                slideMode="drag"
                autoplay={false}
                initialSliderPercentage={50}
              />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Understated Metrics Strip - Compact & 100% Viewport-Fitted */}
      <Reveal delay={0.12} className="mt-4 sm:mt-5">
        <div className="mx-auto grid max-w-2xl grid-cols-1 divide-y divide-line rounded-xl border border-line bg-surface/90 sm:grid-cols-3 sm:divide-x sm:divide-y-0 text-center shadow-xs">
          <div className="px-3 py-2.5 sm:py-3">
            <p className="num text-xl font-semibold tracking-tight text-fg sm:text-2xl">30–40%</p>
            <p className="mt-0.5 text-[11px] text-fg-muted font-normal">Perishables lost before mandi</p>
          </div>
          <div className="px-3 py-2.5 sm:py-3">
            <p className="num text-xl font-semibold tracking-tight text-accent sm:text-2xl">₹89,000 Cr</p>
            <p className="mt-0.5 text-[11px] text-fg-muted font-normal">Annual food processing loss</p>
          </div>
          <div className="px-3 py-2.5 sm:py-3">
            <p className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">6 Vectors</p>
            <p className="mt-0.5 text-[11px] text-fg-muted font-normal">Moisture, O₂, microbes, texture, shelf life</p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
