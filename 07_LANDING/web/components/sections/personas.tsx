"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/section";
import {
  ExpandCards,
  ExpandCardTrigger,
  ExpandCardShared,
  ExpandCardPanel,
  ExpandCardBody,
} from "@/components/ui/expand-card";
import {
  IconChevronRight,
  IconCheck,
  IconUserCheck,
  IconAlertTriangle,
  IconSparkles,
  IconArrowUpRight,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useContent } from "@/lib/use-content";

interface PersonaMeta {
  archetype: string;
  avatar: string;
  quote: string;
  badgeTone: string;
  inputComplexity: string;
  deliverables: string[];
}

const PERSONA_METADATA: PersonaMeta[] = [
  {
    archetype: "D2C Brand Founder & Product Lead",
    avatar: "/images/personas/founder.jpg",
    quote: "I need target barrier specs and unit economics before talking to film converters.",
    badgeTone: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
    inputComplexity: "Low · Product & target life",
    deliverables: [
      "Exact WVTR & OTR barrier threshold requirements (g/m²/day & cc/m²/day)",
      "Feasible commercial film shortlist ranked by cost versus shelf life",
      "Vendor-ready technical packaging RFQ specification sheet",
    ],
  },
  {
    archetype: "Farm Producer & Agri-Cooperative Head",
    avatar: "/images/personas/farmer-grower.jpg",
    quote: "We need crate liners and micro-perforations that stop moisture loss without produce decay.",
    badgeTone: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/25",
    inputComplexity: "Minimal · Crop & temperature",
    deliverables: [
      "Temperature-dependent respiration coefficient (Q10 impact)",
      "Equilibrium Modified Atmosphere (EMAP) perforation & headspace targets",
      "Low-cost crate liner & moisture-retention film recommendations",
    ],
  },
  {
    archetype: "Food Technologist & Lab Researcher",
    avatar: "/images/personas/food-scientist.jpg",
    quote: "I want transparent Arrhenius kinetics, activation energies, and unrounded formulas.",
    badgeTone: "bg-sky-500/10 text-sky-800 dark:text-sky-300 border-sky-500/25",
    inputComplexity: "Full · Overrides & lab values",
    deliverables: [
      "Complete mathematical derivation with raw floating-point values",
      "Temperature activation energies (Ea) for permeation & deterioration kinetics",
      "Full bibliographic source citations with SHA-256 data integrity hashes",
    ],
  },
  {
    archetype: "Packaging Engineer & Extrusion Specialist",
    avatar: "/images/personas/packaging-converter.jpg",
    quote: "We need to verify if our multi-layer film laminates meet tropical Indian shelf life limits.",
    badgeTone: "bg-purple-500/10 text-purple-800 dark:text-purple-300 border-purple-500/25",
    inputComplexity: "Detailed · Film data & thickness",
    deliverables: [
      "Multi-layer laminate barrier calculator (e.g., PET / MET-PET / LDPE)",
      "Heat-seal layer thickness & mechanical puncture strength screening",
      "Condition discrepancy ledger flagging missing ASTM / ISO test parameters",
    ],
  },
];

export function Personas() {
  const t = useTranslations("Personas");
  const { personas } = useContent();

  const tags = [t("tag1"), t("tag2"), t("tag3"), t("tag4")];

  const personaList = personas.items.map((item, index) => {
    const meta = PERSONA_METADATA[index % PERSONA_METADATA.length];
    return {
      id: `persona-${index}`,
      who: item.who,
      tag: tags[index % tags.length],
      archetype: meta.archetype,
      avatar: meta.avatar,
      quote: meta.quote,
      badgeTone: meta.badgeTone,
      inputComplexity: meta.inputComplexity,
      deliverables: meta.deliverables,
      can: item.can,
      gap: item.gap,
      help: item.help,
    };
  });

  return (
    <Section id="personas" tone="accent-tint">
      <SectionHeading eyebrow={t("eyebrow")} title={personas.heading} lede={personas.lede} />

      <ExpandCards scrimOpacity={0.78}>
        {/* App Store Style Persona Tiles Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {personaList.map((persona) => (
            <ExpandCardTrigger
              key={persona.id}
              id={persona.id}
              className="group/card relative h-[420px] sm:h-[460px] w-full rounded-3xl overflow-hidden border border-line/70 shadow-md hover:shadow-2xl hover:border-line-strong transition-all duration-500 text-left cursor-pointer"
            >
              {/* Rest of the card is the image */}
              <ExpandCardShared part="image" as="div" className="absolute inset-0">
                <Image
                  src={persona.avatar}
                  alt={persona.who}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover/card:scale-105"
                />
              </ExpandCardShared>

              {/* Scrim overlay for legibility */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

              {/* Bottom Left: Role Of User */}
              <div className="absolute inset-x-0 bottom-0 p-6 z-10 flex flex-col justify-end">
                <ExpandCardShared
                  part="badge"
                  as="span"
                  className="text-[11px] font-bold uppercase tracking-wider text-accent mb-1 drop-shadow-xs"
                >
                  {persona.tag}
                </ExpandCardShared>
                <ExpandCardShared part="title" as="div">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-md leading-snug">
                    {persona.who}
                  </h3>
                </ExpandCardShared>
              </div>
            </ExpandCardTrigger>
          ))}
        </div>

        {/* Centered Expanded Morphing Dialog Panel */}
        <ExpandCardPanel
          className="bg-surface border border-line p-0 overflow-hidden max-w-2xl rounded-3xl shadow-2xl"
          contentClassName="p-0"
        >
          {({ id }) => {
            const active = personaList.find((p) => p.id === id);
            if (!active) return null;

            return (
              <div className="flex flex-col">
                {/* Header Banner with shared image, badge and title */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-surface-2">
                  <ExpandCardShared part="image" as="div" className="absolute inset-0">
                    <Image
                      src={active.avatar}
                      alt={active.who}
                      fill
                      sizes="(max-width: 768px) 100vw, 672px"
                      className="object-cover object-top"
                    />
                  </ExpandCardShared>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white pr-12">
                    <ExpandCardShared
                      part="badge"
                      as="span"
                      className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-accent/20 text-accent border border-accent/30 mb-2 backdrop-blur-md"
                    >
                      {active.tag}
                    </ExpandCardShared>
                    <ExpandCardShared part="title" as="div">
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-md">
                        {active.who}
                      </h3>
                    </ExpandCardShared>
                    <p className="text-xs sm:text-sm font-semibold text-white/80 mt-1">
                      {active.archetype}
                    </p>
                  </div>
                </div>

                {/* Detail Body */}
                <ExpandCardBody className="p-6 sm:p-8 space-y-6">
                  {/* Persona Perspective Quote */}
                  <blockquote className="text-xs sm:text-sm italic text-fg-muted border-l-2 border-accent pl-3.5 py-0.5">
                    &ldquo;{active.quote}&rdquo;
                  </blockquote>

                  {/* 3 Diagnostic Pillars */}
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <div className="rounded-2xl border border-line/80 bg-surface-2/40 p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                          <IconUserCheck className="w-4 h-4 shrink-0" />
                          <span>{t("canTellUs")}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-fg-muted">{active.can}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-line/80 bg-surface-2/40 p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                          <IconAlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{t("mightBeMissing")}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-fg-muted">{active.gap}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-line/80 bg-surface-2/40 p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
                          <IconSparkles className="w-4 h-4 shrink-0" />
                          <span>{t("getAnyway")}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-fg-muted">{active.help}</p>
                      </div>
                    </div>
                  </div>

                  {/* Key Deliverables for this Role */}
                  <div className="rounded-2xl border border-line/70 bg-surface-2/20 p-4 sm:p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-fg mb-3">
                      Tailored Engineering Deliverables
                    </h4>
                    <ul className="space-y-2.5">
                      {active.deliverables.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-fg-muted">
                          <IconCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Footer CTA Row */}
                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-line/60">
                    <div className="text-xs text-fg-subtle">
                      Adaptive calculation profile active for {active.who}
                    </div>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-accent text-white text-xs font-bold hover:bg-accent/90 transition-all shadow-sm shrink-0"
                    >
                      <span>Launch Tailored Simulation</span>
                      <IconArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </ExpandCardBody>
              </div>
            );
          }}
        </ExpandCardPanel>
      </ExpandCards>

      <p className="mt-6 text-[13px] leading-relaxed text-fg-subtle">{t("footerNote")}</p>
    </Section>
  );
}

export default Personas;
