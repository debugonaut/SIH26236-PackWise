"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { Parallax } from "@/components/ui/parallax";
import { GridBackdrop } from "@/components/effects/backdrop";
import {
  BookOpen,
  Database,
  FileText,
  Gauge,
  Layers,
  ListChecks,
  Ruler,
  Scroll,
} from "@/components/ui/icon";
import { coverage } from "@/lib/content";

const icons = [Database, BookOpen, Scroll, ListChecks, Layers, FileText, Ruler, Gauge];

export function Coverage() {
  return (
    <Section id="evidence" className="overflow-hidden">
      {/* The one place a grid appears: this section is about the data, so a faint
          technical texture belongs here and nowhere else. */}
      <GridBackdrop size={44} />

      <div className="relative flex flex-col">
      <SectionHeading
        eyebrow="09 · The evidence base"
        title={coverage.heading}
        lede={coverage.lede}
      />

      <Parallax speed={14}>
        <Stagger
          className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4"
          step={0.06}
        >
          {coverage.stats.map((stat, index) => {
            const Icon = icons[index % icons.length];
            return (
              <StaggerItem key={stat.label} className="bg-surface">
                <div className="group/cov flex h-full flex-col gap-3 p-5 transition-colors duration-300 hover:bg-surface-2">
                  <Icon size={15} className="text-fg-subtle transition-colors duration-300 group-hover/cov:text-accent" />
                  <div className="flex items-baseline gap-1.5">
                    <span className="num text-3xl font-semibold tracking-tight text-fg">
                      <Counter value={stat.value} duration={1.2 + index * 0.1} />
                    </span>
                    <span className="text-[12px] text-fg-subtle">{stat.label}</span>
                  </div>
                  <p className="text-[11.5px] leading-snug text-fg-subtle">{stat.detail}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Parallax>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            How correctness is shown
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
            There is no accuracy percentage anywhere in this project, because the problem statement
            specifies no metric and there is no classifier here. Correctness is demonstrated by
            reproducing nine published results, each with an expected value and a stated tolerance.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            What is deliberately not here
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
            No synthetic property values. No interpolated numbers presented as measured.            No accuracy
            figure for a system that has not been built. Machine learning appears only where it
            estimates a missing value, and it is always labelled as an estimate with its model and
            interval attached.
          </p>
        </div>
      </div>
      </div>
    </Section>
  );
}
