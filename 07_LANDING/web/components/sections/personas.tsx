"use client";

import * as React from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Carousel, Card, type CarouselCard } from "@/components/ui/apple-cards-carousel";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";

/** One local photo per persona; verified in the repo's public/images. */
const images = [
  "/images/pexels-polina-packaging.jpg", // hands holding a packed strawberry tray
  "/images/commodities/tomato.jpg", // fresh produce on the vine
  "/images/preservation-after.jpg", // lab bench with sample bag and microscope
  "/images/packaging-pantry-pexels.jpg", // stacks of wrapped food trays
];

const rows = [
  { key: "canTellUs" as const, field: "can" as const },
  { key: "mightBeMissing" as const, field: "gap" as const },
  { key: "getAnyway" as const, field: "help" as const },
];

export function Personas() {
  const t = useTranslations("Personas");
  const { personas } = useContent();

  const tags = [t("tag1"), t("tag2"), t("tag3"), t("tag4")];

  const cards: CarouselCard[] = personas.items.map((persona, index) => ({
    src: images[index % images.length],
    title: persona.who,
    category: tags[index % tags.length],
    content: (
      <div className="flex flex-col gap-6">
        <div className="relative h-52 w-full overflow-hidden rounded-2xl sm:h-64">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[index % images.length]}
            alt={persona.who}
            className="h-full w-full object-cover"
          />
        </div>
        <dl className="grid gap-5 sm:grid-cols-3 sm:gap-6">
          {rows.map((row) => (
            <div key={row.key}>
              <dt className="num text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                {t(row.key)}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-fg-muted">
                {persona[row.field]}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  }));

  return (
    <Section id="personas" tone="accent-tint">
      <SectionHeading eyebrow={t("eyebrow")} title={personas.heading} lede={personas.lede} />

      <Carousel items={cards.map((card, index) => <Card key={card.title} card={card} index={index} />)} />

      <p className="mt-2 text-[13px] leading-relaxed text-fg-subtle">
        {t("footerNote")}
      </p>
    </Section>
  );
}
