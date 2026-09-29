"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Accordion } from "@/components/ui/accordion";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";

export function Questions() {
  const t = useTranslations("Questions");
  const { faq } = useContent();
  const items = faq.items.map((item) => ({ q: item.q, a: item.a }));

  return (
    <Section id="questions">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <SectionHeading eyebrow={t("eyebrow")} title={faq.heading} lede={t("faqLede")} />
        </div>

        <Accordion items={items} defaultOpen={0} />
      </div>
    </Section>
  );
}
