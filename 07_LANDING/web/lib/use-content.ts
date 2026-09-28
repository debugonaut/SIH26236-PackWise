/**
 * Hook that returns all landing page content, reading from next-intl translations
 * for the currently active locale while preserving the same content structure
 * that the section components expect.
 *
 * Technical/scientific values (numbers, formulas, units, codes) remain constant
 * across locales — only prose and UI labels are translated.
 */
"use client";

import { useTranslations } from "next-intl";

export function useContent() {
  const t = useTranslations("Content");

  const chain = {
    heading: t("chain.heading"),
    lede: t("chain.lede"),
    steps: [0, 1, 2, 3].map((i) => ({
      n: t(`chain.steps.${i}.n`),
      title: t(`chain.steps.${i}.title`),
      plain: t(`chain.steps.${i}.plain`),
      ...(i === 1 ? { mono: "WVTR · OTR · CTR · transmission ratio" } : {}),
      ...(i === 2 ? { mono: "constraint filter" } : {}),
      ...(i === 3 ? { mono: "WSM · WPM · WASPAS · TOPSIS" } : {}),
    })),
    gapNote: t("chain.gapNote"),
  };

  const arithmetic = {
    heading: t("arithmetic.heading"),
    lede: t("arithmetic.lede"),
    product: t("arithmetic.product"),
    formula: t("arithmetic.formula"),
    steps: [
      { label: t("arithmetic.steps.0.label"), value: "4.0", unit: "g", work: t("arithmetic.steps.0.work"), },
      { label: t("arithmetic.steps.1.label"), value: "0.0437", unit: "m²", work: t("arithmetic.steps.1.work"), },
      { label: t("arithmetic.steps.2.label"), value: "180", unit: "days", work: t("arithmetic.steps.2.work"), },
      { label: t("arithmetic.steps.3.label"), value: "0.51", unit: "g/m²/day", work: t("arithmetic.steps.3.work"), emphasis: true },
    ],
    verdict: {
      heading: t("arithmetic.verdict.heading"),
      required: 0.51,
      rows: [
        { film: "PVC", wvtr: 34.8, verdict: "fails", margin: "68× too permeable", conditions: "38 °C, 90 % RH" },
        { film: "LDPE", wvtr: 11.67, verdict: "fails", margin: "23× too permeable", conditions: "38 °C, 90 % RH" },
        { film: "BOPP", wvtr: 4.91, verdict: "fails", margin: "9.6× too permeable", conditions: "38 °C, 90 % RH" },
        { film: "PET", wvtr: 4, verdict: "fails", margin: "6–10× too permeable", conditions: "vendor range 3–5", range: true, note: "Commercial range. No single measured value." },
      ],
      punchline: t("arithmetic.verdict.punchline"),
    },
  };

  const conditions = {
    heading: t("conditions.heading"),
    lede: t("conditions.lede"),
    pair: {
      label: t("conditions.pair.label"),
      a: { value: 11.67, source: t("conditions.pair.a.source"), condition: t("conditions.pair.a.condition") },
      b: { value: 2.8, source: t("conditions.pair.b.source"), condition: t("conditions.pair.b.condition") },
      ratio: "4.2×",
    },
    causes: [
      { label: t("conditions.causes.0.label"), value: "≈1.9×", plain: t("conditions.causes.0.plain") },
      { label: t("conditions.causes.1.label"), value: "≈2.2×", plain: t("conditions.causes.1.plain") },
    ],
    conclusion: t("conditions.conclusion"),
  };

  const provenance = {
    heading: t("provenance.heading"),
    lede: t("provenance.lede"),
    chain: [0, 1, 2, 3, 4].map((i) => ({
      level: t(`provenance.chain.${i}.level`),
      detail: t(`provenance.chain.${i}.detail`),
      kind: ["value", "formula", "inputs", "basis", "source"][i],
    })),
    rule: t("provenance.rule"),
    badges: [0, 1, 2, 3].map((i) => ({
      label: t(`provenance.badges.${i}.label`),
      plain: t(`provenance.badges.${i}.plain`),
      tone: ["ok", "refuse", "neutral", "neutral"][i],
    })),
  };

  const sensitivity = {
    heading: t("sensitivity.heading"),
    lede: t("sensitivity.lede"),
    criterion: "Water vapour permeation rating",
    criticality: 14.1,
    baseline: "PLA",
    flipped: "PHB",
    order: [
      "Water vapour permeation rating",
      "Cost",
      "Elongation at break",
      "Tensile strength",
      "Oxygen permeation rating",
      "Melting temperature",
      "Tensile modulus",
    ],
    methods: [
      { name: "WSM", top: "PLA" },
      { name: "WPM", top: "PLA" },
      { name: "WASPAS", top: "PLA" },
      { name: "TOPSIS", top: "PHB", dissent: true },
      { name: "Aggregated", top: "PLA", aggregated: true },
    ],
    note: t("sensitivity.note"),
    survival: {
      heading: t("sensitivity.survival.heading"),
      body: t("sensitivity.survival.body"),
    },
  };

  const refusal = {
    heading: t("refusal.heading"),
    lede: t("refusal.lede"),
    claim: t("refusal.claim"),
    bad: { code: `{ "error": "insufficient data" }`, note: t("refusal.bad.note") },
    good: {
      status: t("refusal.good.status"),
      fields: [0, 1, 2, 3, 4, 5].map((i) => ({
        key: t(`refusal.good.fields.${i}.key`),
        value: t(`refusal.good.fields.${i}.value`),
      })),
    },
    states: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
      code: t(`refusal.states.${i}.code`),
      label: t(`refusal.states.${i}.label`),
      kind: ["ok", "refuse", "refuse", "refuse", "refuse", "refuse", "error", "error", "error"][i],
    })),
    why: [t("refusal.why.0"), t("refusal.why.1")],
  };

  const personas = {
    heading: t("personas.heading"),
    lede: t("personas.lede"),
    items: [0, 1, 2, 3].map((i) => ({
      who: t(`personas.items.${i}.who`),
      can: t(`personas.items.${i}.can`),
      gap: t(`personas.items.${i}.gap`),
      help: t(`personas.items.${i}.help`),
    })),
  };

  const coverage = {
    heading: t("coverage.heading"),
    lede: t("coverage.lede"),
    stats: [151, 528, 7, 9, 7, 34, 9, 4].map((value, i) => ({
      value,
      suffix: "",
      label: t(`coverage.stats.${i}.label`),
      detail: t(`coverage.stats.${i}.detail`),
    })),
  };

  const limits = {
    heading: t("limits.heading"),
    lede: t("limits.lede"),
    claimed: [0, 1, 2, 3].map((i) => t(`limits.claimed.${i}`)),
    notClaimed: [0, 1, 2, 3].map((i) => t(`limits.notClaimed.${i}`)),
    items: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
      id: t(`limits.items.${i}.id`),
      title: t(`limits.items.${i}.title`),
      plain: t(`limits.items.${i}.plain`),
    })),
    disclaimer: t("limits.disclaimer"),
  };

  const faq = {
    heading: t("faq.heading"),
    items: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
      q: t(`faq.items.${i}.q`),
      a: t(`faq.items.${i}.a`),
    })),
  };

  const closing = {
    heading: t("closing.heading"),
    lede: t("closing.lede"),
    primary: t("closing.primary"),
    secondary: t("closing.secondary"),
  };

  const glossary = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
    term: t(`glossary.${i}.term`),
    plain: t(`glossary.${i}.plain`),
  }));

  return {
    chain,
    arithmetic,
    conditions,
    provenance,
    sensitivity,
    refusal,
    personas,
    coverage,
    limits,
    faq,
    closing,
    glossary,
  };
}
