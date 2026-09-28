"use client";

import * as React from "react";
// next-intl's Link keeps the locale prefix, so /login lands on /hi/login for a
// Hindi reader instead of dropping them back into English.
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { GridBackdrop } from "@/components/effects/backdrop";
import { ArrowUpRight, ShieldCheck } from "@/components/ui/icon";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";
import { project } from "@/lib/content";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function Closing() {
  const t = useTranslations("Closing");
  const tNav = useTranslations("Nav");
  const { closing } = useContent();
  return (
    <section id="start" className="relative isolate overflow-hidden border-t border-line">
      <GridBackdrop size={48} />

      <Container className="relative py-24 sm:py-32">
        <Reveal>
          <p className="num text-[11px] tracking-[0.18em] text-accent uppercase">
            {project.id} · {t("decisionSupport")}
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
                aria-label={tNav("homeAriaLabel")}
                className="inline-block hover:opacity-85 transition"
              >
                <BrandLockup />
              </Link>
              <p className="text-xs leading-relaxed text-fg-muted max-w-xs">
                {t("brandDescription")}
              </p>
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-fg-subtle">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {t("sihPlatform")}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ok">
                  <span className="size-1.5 rounded-full bg-ok" />
                  {t("deterministicOffline")}
                </span>
              </div>
            </div>

            {/* Col 2: Platform Architecture & Modules */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                {t("platformModules")}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <a
                    href="#calculator"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("interactiveCalculator")}
                  </a>
                </li>
                <li>
                  <a
                    href="#problem"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("spoilageProblem")}
                  </a>
                </li>
                <li>
                  <a
                    href="#how"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("howPermeability")}
                  </a>
                </li>
                <li>
                  <a
                    href="#example"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("strawberryProof")}
                  </a>
                </li>
                <li>
                  <a
                    href="#evidence"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("barrierRidgeCurves")}
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Scientific Models & Criteria */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                {t("scienceStandards")}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <a
                    href="#conditions"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("storageRespiration")}
                  </a>
                </li>
                <li>
                  <a
                    href="#sensitivity"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("sensitivityAnalysis")}
                  </a>
                </li>
                <li>
                  <a
                    href="#refusal"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("refusalContract")}
                  </a>
                </li>
                <li>
                  <a
                    href="#coverage"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("foodsCovered")}
                  </a>
                </li>
                <li>
                  <a
                    href="#questions"
                    className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-accent transition-colors"
                  >
                    <span className="h-px w-0 bg-accent transition-all duration-200 group-hover:w-2.5" />
                    {t("glossaryFaq")}
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Model Verification & Quick Launch */}
            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase font-semibold">
                {t("verificationAccess")}
              </p>
              <div className="mt-4 rounded-xl border border-line bg-surface p-3.5 space-y-3">
                <div className="flex items-start gap-2">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-ok" />
                  <p className="text-[11.5px] leading-relaxed text-fg-muted">
                    {t("verificationNote")}
                  </p>
                </div>
                <Link
                  href="/login"
                  className="w-full py-2 px-3 rounded-lg bg-accent hover:bg-accent-deep active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <span>{t("launchPlatform")}</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>

          </div>

          {/* Sub-footer Separator */}
          <div className="mt-12 pt-6 border-t border-line flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-[11.5px] text-fg-muted">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span>© {new Date().getFullYear()} {project.name}</span>
              <span className="hidden sm:inline text-line-strong">·</span>
              <span>{t("builtForSIH")}</span>
            </div>
            
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <Link href="/terms" className="hover:text-accent transition">
                {t("terms")}
              </Link>
              <span className="text-line-strong">·</span>
              <Link href="/privacy" className="hover:text-accent transition">
                {t("privacy")}
              </Link>
              <span className="text-line-strong">·</span>
              <Link href="/login" className="hover:text-fg transition">
                {t("signIn")}
              </Link>
              <span className="text-line-strong">·</span>
              <a
                href="#main"
                className="hover:text-accent transition flex items-center gap-1 group"
              >
                <span>{t("backToTop")}</span>
                <span className="transition-transform group-hover:-translate-y-0.5">↑</span>
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </section>
  );
}
