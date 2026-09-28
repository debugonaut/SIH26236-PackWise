"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/section";
import { TaglineReveal } from "@/components/effects/backdrop";
import { project } from "@/lib/content";

/**
 * The tagline moment (.agents/skills/landing-page-design §B11). It is its own
 * beat, not stacked under the hero, and the words resolve one at a time.
 *
 * The display sentence is the translated thesis from the Content messages; the
 * English `project.thesis` constant is only the fallback, so a missing key can
 * never blank the section.
 */
export function TaglineBand() {
  const t = useTranslations("Tagline");
  const thesis = t.has("thesis") ? t("thesis") : project.thesis;
  return (
    <section className="relative border-y border-accent-tint-border section-glow-tint py-24 sm:py-32">
      <Container>
        <p className="num mb-8 text-[11px] tracking-[0.18em] text-fg-subtle uppercase">
          {t("eyebrow")}
        </p>
        <TaglineReveal
          text={thesis}
          className="max-w-4xl text-3xl leading-[1.15] font-semibold tracking-tight text-fg sm:text-4xl lg:text-5xl"
        />
        <p className="mt-8 max-w-2xl text-base text-fg-muted">
          {t("body")}
        </p>
      </Container>
    </section>
  );
}
