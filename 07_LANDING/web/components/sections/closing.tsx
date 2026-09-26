"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { GridBackdrop } from "@/components/effects/backdrop";
import { ArrowUpRight, ShieldCheck } from "@/components/ui/icon";
import { closing, project } from "@/lib/content";

export function Closing() {
  return (
    <section id="start" className="relative isolate overflow-hidden border-t border-line">
      <GridBackdrop size={48} />

      <Container className="relative py-24 sm:py-32">
        <Reveal>
          <p className="num text-[11px] tracking-[0.18em] text-accent uppercase">
            {project.id} · decision support
          </p>
          <h2 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-fg text-balance sm:text-4xl lg:text-5xl">
            {closing.heading}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
            {closing.lede}
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-9">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Button href="#example" size="lg" showArrow className="w-full sm:w-auto">
              {closing.primary}
            </Button>
            <Button href="#refusal" size="lg" variant="outline" hover="draw" className="w-full sm:w-auto">
              {closing.secondary}
            </Button>
          </div>
        </Reveal>
      </Container>

      <footer className="relative border-t border-line bg-surface/50">
        <Container className="pt-14 pb-10">
          {/* Main Footer Grid: 4 Balanced Columns */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            
            {/* Col 1: Brand & Problem Identification */}
            <div className="space-y-4">
              <Link
                href="/"
                aria-label="PackagingAdvisor Home"
                className="font-bold text-[22px] tracking-[-0.03em] leading-none text-fg inline-block hover:opacity-85 transition"
              >
                Packaging<span className="text-accent ml-0.5">Advisor</span>
              </Link>
              <p className="text-xs leading-relaxed text-fg-muted max-w-xs">
                Deterministic decision support for food barrier packaging. Compute WVTR, OTR, and shelf-life constraints from published empirical standards.
              </p>
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-fg-subtle">
                  <span className="size-1.5 rounded-full bg-accent" />
                  SIH26236 Solution Platform
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ok">
                  <span className="size-1.5 rounded-full bg-ok" />
                  Deterministic &amp; Offline-Ready
                </span>
              </div>
            </div>

            {/* Col 2: Platform Architecture & Modules */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                Platform Modules
              </p>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <a
                    href="#calculator"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Interactive Calculator
                  </a>
                </li>
                <li>
                  <a
                    href="#problem"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    01 · Spoilage Problem
                  </a>
                </li>
                <li>
                  <a
                    href="#how"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    02 · How Permeability Works
                  </a>
                </li>
                <li>
                  <a
                    href="#example"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Strawberry Proof Case
                  </a>
                </li>
                <li>
                  <a
                    href="#evidence"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Barrier Ridge Curves
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Scientific Models & Criteria */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                Science &amp; Standards
              </p>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <a
                    href="#conditions"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Storage &amp; Respiration
                  </a>
                </li>
                <li>
                  <a
                    href="#sensitivity"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Sensitivity Analysis
                  </a>
                </li>
                <li>
                  <a
                    href="#refusal"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Refusal Contract (R-01..09)
                  </a>
                </li>
                <li>
                  <a
                    href="#coverage"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    528 Foods Covered
                  </a>
                </li>
                <li>
                  <a
                    href="#questions"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    Glossary &amp; FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Model Verification & Quick Launch */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                Verification &amp; Access
              </p>
              <div className="mt-4 rounded-xl border border-line bg-surface p-3.5 space-y-3">
                <div className="flex items-start gap-2">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-ok" />
                  <p className="text-[11.5px] leading-relaxed text-fg-muted">
                    Derived from ASTM F1249/D3985 test methods. Zero black-box guesswork.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="w-full py-2 px-3 rounded-lg bg-accent hover:bg-accent-deep active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <span>Launch Platform</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>

          </div>

          {/* Sub-footer Separator */}
          <div className="mt-12 pt-6 border-t border-line flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-[11.5px] text-fg-muted">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span>© {new Date().getFullYear()} PackagingAdvisor</span>
              <span className="hidden sm:inline text-line-strong">·</span>
              <span>Built for SIH26236 Problem Statement</span>
            </div>
            
            <div className="flex items-center gap-5">
              <Link href="/login" className="hover:text-fg transition">
                Sign In
              </Link>
              <span className="text-line-strong">·</span>
              <a
                href="#main"
                className="hover:text-accent transition flex items-center gap-1 group"
              >
                <span>Back to top</span>
                <span className="transition-transform group-hover:-translate-y-0.5">↑</span>
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </section>
  );
}
