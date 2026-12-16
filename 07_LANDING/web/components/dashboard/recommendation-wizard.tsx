"use client";

import * as React from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { WizardStepper, type WizardStep } from "@/components/ui/wizard-stepper";
import { Switch } from "@/components/theme/theme-toggle";
import { ResultPanel } from "@/components/dashboard/result-panel";
import { Thumb } from "@/components/dashboard/thumb";
import {
  COMMODITIES,
  CATEGORY_LABELS,
  CATEGORY_DEFAULTS,
  CRITICAL_MOISTURE,
  searchCommodities,
  commoditySubtitle,
  findCommodityById,
  isProduceCategory,
  type Commodity,
  type CommodityCategory,
} from "@/lib/commodities";
import { commodityImageSrc } from "@/lib/image-source";
import { loadMarketIndex, marketSubtitle, searchMarket, type MarketProduct } from "@/lib/market-index";
import type { RecommendRequest } from "@/lib/api";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  Beaker,
  Calendar,
  Check,
  Droplets,
  Gauge,
  Layers,
  Leaf,
  Package,
  Ruler,
  Scale,
  ShieldCheck,
  Snowflake,
  Sprout,
  Sun,
  Thermometer,
  Truck,
  Wind,
} from "@/components/ui/icon";
import { MaterialStack } from "@/components/dashboard/material-stack";
import {
  Chip,
  Eyebrow,
  SelectCard,
  StatInput,
  StepCard,
  SummaryRail,
} from "@/components/dashboard/wizard-recipe";

/* ---------------------------------------------------------------------------
   RecommendationWizard — the dashboard's working content.

   Four steps map onto the engine's flat RecommendRequest: commodity (with
   composition autofill from the seeded IFCT catalogue), storage requirement,
   package geometry, preferences. The request is built per the typed boundary
   in lib/api.ts and handed to ResultPanel, which owns the engine call.

   All typography is one family; role is carried by weight only (design review).
--------------------------------------------------------------------------- */

const STORAGE_KEY = "sih26236-wizard-v2";

type StorageType = "ambient" | "chilled" | "frozen";
type Priority = "barrier" | "cost" | "sustainability";

export type WizardData = {
  commodityId: string;
  // composition (autofilled from the catalogue, user-editable)
  moisturePct: string;
  fatPct: string;
  criticalMoisturePct: string;
  respirationRate: string;
  // requirement
  shelfLifeDays: string;
  storageTempC: string;
  relativeHumidityPct: string;
  storageType: StorageType;
  transportHours: string;
  // package
  fillWeightG: string;
  permeableAreaM2: string;
  freeVolumeCm3: string;
  // preferences (client-side hint; the engine ranks barrier-first by default)
  prioritise: Priority;
  allowPerforation: boolean;
};

const INITIAL_DATA: WizardData = {
  commodityId: "",
  moisturePct: "",
  fatPct: "",
  criticalMoisturePct: "",
  respirationRate: "",
  shelfLifeDays: "",
  storageTempC: "",
  relativeHumidityPct: "",
  storageType: "ambient",
  transportHours: "24",
  fillWeightG: "200",
  permeableAreaM2: "0.0437",
  freeVolumeCm3: "618",
  prioritise: "barrier",
  allowPerforation: true,
};

const STEPS: Pick<WizardStep, "id" | "icon">[] = [
  { id: "commodity", icon: Sprout },
  { id: "storage", icon: Thermometer },
  { id: "package", icon: Layers },
  { id: "preferences", icon: Gauge },
];

/* ------------------------------------------------------------------------- */
/* Commodity combobox — search with thumbnails, keyboard navigation           */
/* ------------------------------------------------------------------------- */

/* ------------------------------------------------------------------------- */
/* Selection model — a catalogue commodity or a retail SKU from the market    */
/* ------------------------------------------------------------------------- */

/** A picked row, whichever catalogue it came from. `market:` prefix = OFF SKU. */
type Picked =
  | { kind: "catalogue"; id: string; row: Commodity }
  | { kind: "market"; code: string; row: MarketProduct };

function resolvePicked(value: string, market: MarketProduct[] | null): Picked | null {
  if (!value) return null;
  if (value.startsWith("market:")) {
    const code = value.slice("market:".length);
    const row = market?.find((product) => product.code === code);
    return row ? { kind: "market", code, row } : null;
  }
  const row = findCommodityById(value);
  return row ? { kind: "catalogue", id: value, row } : null;
}

/* ------------------------------------------------------------------------- */
/* Commodity combobox — search with thumbnails, keyboard navigation           */
/* ------------------------------------------------------------------------- */

function CommodityCombobox({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const t = useTranslations("Dashboard.commodity");
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [marketIndex, setMarketIndex] = React.useState<Awaited<ReturnType<typeof loadMarketIndex>> | null>(null);
  const [marketFailed, setMarketFailed] = React.useState(false);
  const [marketAttempt, setMarketAttempt] = React.useState(0);

  // The market index is fetched lazily on first open: the wizard must not pay
  // the ~2.9 MB cost before the user asks for it, and a localStorage-restored
  // market selection needs it to render its row.
  //
  // While it is in flight the dropdown shows a loading row. Without one, a
  // catalogue-only list is indistinguishable from a working list that simply
  // has no market match, which reads as "the market data is missing".
  React.useEffect(() => {
    if (!open || marketIndex) return;
    let active = true;
    setMarketFailed(false);
    loadMarketIndex().then(
      (index) => {
        if (active) setMarketIndex(index);
      },
      () => {
        if (active) setMarketFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [open, marketIndex, marketAttempt]);

  const catalogueResults = React.useMemo(
    () => (query.trim() ? searchCommodities(query, 4) : COMMODITIES.slice(0, 4)),
    [query],
  );
  const marketResults = React.useMemo(
    () => (marketIndex ? searchMarket(marketIndex, query, 10) : []),
    [marketIndex, query],
  );

  React.useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  /** Keyboard list order: catalogue rows first, then market rows. */
  const flatResults: { key: string; pick: () => void }[] = [
    ...catalogueResults.map((row) => ({
      key: row.id,
      pick: () => { onChange(row.id); setQuery(""); setOpen(false); },
    })),
    ...marketResults.map((row) => ({
      key: `market:${row.code}`,
      pick: () => { onChange(`market:${row.code}`); setQuery(""); setOpen(false); },
    })),
  ];

  return (
    <div ref={boxRef} className="relative flex flex-col gap-2">
      <label htmlFor="commodity-search" className="text-[13px] font-semibold text-fg">
        {t("label")}
        <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">
          {t("searchHint")}
        </span>
      </label>
      <div className="relative">
        {(
          <input
            id="commodity-search"
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="commodity-listbox"
            autoComplete="off"
            placeholder={t("searchPlaceholder")}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setHighlight(0);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setHighlight((h) => Math.min(flatResults.length - 1, h + 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setHighlight((h) => Math.max(0, h - 1));
              } else if (event.key === "Enter" && open && flatResults[highlight]) {
                event.preventDefault();
                flatResults[highlight].pick();
              } else if (event.key === "Escape") {
                setOpen(false);
              }
            }}
            className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle/60 transition-colors focus:border-accent/60 focus:outline-none"
          />
        )}

        <AnimatePresence>
          {open && (
            <motion.ul
              id="commodity-listbox"
              role="listbox"
              data-lenis-prevent
              initial={false}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-xl"
            >
              {flatResults.length === 0 && (
                <li className="px-3 py-4 text-center text-[12px] text-fg-subtle">
                  {marketIndex
                    ? t("noMatch")
                    : marketFailed
                      ? "The market catalogue did not load. The 44-row catalogue above still works."
                      : "Loading the market catalogue…"}
                </li>
              )}
              {catalogueResults.map((row, index) => (
                <li key={row.id} role="option" aria-selected={index === highlight}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => { onChange(row.id); setQuery(""); setOpen(false); }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                      index === highlight ? "bg-accent-soft" : "hover:bg-surface-2",
                    )}
                  >
                    <Thumb
                      src={commodityImageSrc(row.id, row.name, 36)}
                      alt={row.name}
                      size={36}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-fg">
                        {row.name}
                      </span>
                      <span className="block truncate text-[11px] text-fg-subtle">
                        {commoditySubtitle(row)}
                        {row.completeness === "FULL"
                          ? ` · ${t("validated")}`
                          : ` · ${t("onFile")}`}
                      </span>
                    </span>
                    {row.respires && (
                      <span className="shrink-0 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-fg-muted">
                        {t("respiring")}
                      </span>
                    )}
                  </button>
                </li>
              ))}
              {/* The market section announces itself as soon as there are
                  catalogue rows above it, so the list never silently reads as
                  catalogue-only. */}
              {(catalogueResults.length > 0 || marketResults.length > 0) && (
                <li
                  aria-hidden
                  className="flex items-center justify-between gap-2 border-t border-line px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-fg-subtle"
                >
                  <span>
                    From the market
                    {marketIndex
                      ? ` — ${marketResults.length} of ${marketIndex.count.toLocaleString()} real packs`
                      : ""}
                  </span>
                  {!marketIndex && !marketFailed && (
                    <span className="flex items-center gap-1.5 normal-case tracking-normal">
                      <span className="size-2.5 animate-spin rounded-full border-2 border-line border-t-accent" />
                      loading
                    </span>
                  )}
                </li>
              )}
              {marketFailed && catalogueResults.length > 0 && (
                <li className="px-3 py-2">
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setMarketAttempt((n) => n + 1)}
                    className="text-[11px] font-medium text-fg-muted underline decoration-dotted underline-offset-2 transition-colors hover:text-fg"
                  >
                    Market catalogue unavailable — retry
                  </button>
                </li>
              )}
              {marketIndex && marketResults.length === 0 && query.trim() !== "" && (
                <li className="px-3 pb-2 text-[11px] text-fg-subtle">
                  No market pack matches “{query.trim()}”
                </li>
              )}
              {marketResults.map((row, marketIndex2) => (
                <li
                  key={`market:${row.code}`}
                  role="option"
                  aria-selected={catalogueResults.length + marketIndex2 === highlight}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHighlight(catalogueResults.length + marketIndex2)}
                    onClick={() => { onChange(`market:${row.code}`); setQuery(""); setOpen(false); }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                      catalogueResults.length + marketIndex2 === highlight
                        ? "bg-accent-soft"
                        : "hover:bg-surface-2",
                    )}
                  >
                    <Thumb src={row.image} alt={row.name} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-fg">
                        {row.name}
                      </span>
                      <span className="block truncate text-[11px] text-fg-subtle">
                        {marketSubtitle(row)}
                        {" · "}
                        {row.fatPct != null ? `fat ${row.fatPct} g · ` : ""}archetype defaults
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-fg-muted">
                      {row.arch}
                    </span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Validation and request building                                            */
/* ------------------------------------------------------------------------- */

/** Honest progress for the step card's track: how much of the step's required
    input is actually satisfied — computed feedback, not decoration. */
function stepProgress(index: number, data: WizardData): number {
  const filled = (v: string) => v.trim() !== "" && Number.isFinite(Number(v));
  switch (index) {
    case 0: {
      if (!data.commodityId) return 0;
      const parts: boolean[] = [true];
      if (Number(data.moisturePct) > 20) {
        parts.push(data.criticalMoisturePct.trim() !== "");
      }
      return parts.filter(Boolean).length / parts.length;
    }
    case 1:
      return (
        [
          filled(data.shelfLifeDays) && Number(data.shelfLifeDays) > 0,
          filled(data.storageTempC),
          filled(data.relativeHumidityPct) &&
            Number(data.relativeHumidityPct) >= 1 &&
            Number(data.relativeHumidityPct) <= 100,
        ].filter(Boolean).length / 3
      );
    case 2:
      return (
        [
          filled(data.fillWeightG) && Number(data.fillWeightG) > 0,
          filled(data.permeableAreaM2) && Number(data.permeableAreaM2) > 0,
          filled(data.freeVolumeCm3) && Number(data.freeVolumeCm3) > 0,
        ].filter(Boolean).length / 3
      );
    default:
      return 1;
  }
}

function stepError(index: number, data: WizardData): string | null {
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));
  switch (index) {
    case 0: {
      if (!data.commodityId) return "pick a commodity to continue";
      if (data.moisturePct.trim() !== "") {
        const m = num(data.moisturePct);
        if (!(m >= 0 && m <= 100)) return "moisture must be between 0 and 100%";
      }
      if (data.fatPct.trim() !== "") {
        const f = num(data.fatPct);
        if (!(f >= 0 && f <= 100)) return "fat / oil must be between 0 and 100%";
      }
      if (data.criticalMoisturePct.trim() !== "") {
        const cm = num(data.criticalMoisturePct);
        if (!(cm >= 0 && cm <= 100)) return "critical moisture must be between 0 and 100%";
        if (data.moisturePct.trim() !== "" && Math.abs(cm - num(data.moisturePct)) < 1e-9) {
          return "critical moisture must differ from initial moisture";
        }
      }
      if (data.respirationRate.trim() !== "" && !(num(data.respirationRate) >= 0)) {
        return "respiration rate cannot be negative";
      }
      return null;
    }
    case 1: {
      if (!(num(data.shelfLifeDays) > 0)) return "shelf life must be a positive number of days";
      const temp = num(data.storageTempC);
      if (Number.isNaN(temp) || temp < -80 || temp > 80) {
        return "storage temperature must be between -80 and 80 °C";
      }
      const rh = num(data.relativeHumidityPct);
      if (!(rh >= 1 && rh <= 100)) return "relative humidity must be between 1 and 100%";
      if (data.transportHours.trim() !== "" && !(num(data.transportHours) >= 0)) {
        return "transport duration cannot be negative";
      }
      return null;
    }
    case 2: {
      if (!(num(data.fillWeightG) > 0)) return "fill weight must be a positive mass";
      if (!(num(data.permeableAreaM2) > 0)) return "permeable area must be a positive area";
      if (!(num(data.freeVolumeCm3) > 0)) return "free volume must be a positive volume";
      return null;
    }
    default:
      return null;
  }
}

function buildRequest(data: WizardData, market: MarketProduct[] | null): RecommendRequest {
  const picked = resolvePicked(data.commodityId, market);
  const numOr = (v: string, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) && v.trim() !== "" ? n : fallback;
  };
  const numOrNull = (v: string) => {
    const n = Number(v);
    return Number.isFinite(n) && v.trim() !== "" ? n : null;
  };

  /** Composition sources: market SKU → archetype defaults; catalogue → IFCT. */
  const moistureFallback =
    picked?.kind === "market" ? picked.row.moisturePct : (picked?.row.moisturePct ?? 5);
  const fatFallback =
    picked?.kind === "market"
      ? (picked.row.fatPct ?? 0)
      : (picked?.kind === "catalogue" ? (picked.row.fatPct ?? CATEGORY_DEFAULTS[picked.row.category].fatPct) : 0);
  const name =
    picked?.kind === "market"
      ? `${picked.row.brand ? `${picked.row.brand.split(",")[0].trim()} ` : ""}${picked.row.name}`
      : (picked?.row.name ?? "Generic Commodity");
  const respires =
    picked?.kind === "market" ? picked.row.respires : isProduceCategory((picked?.kind === "catalogue" ? picked.row.category : "snack"));
  const respirationFallback =
    picked?.kind === "market" ? picked.row.respirationRate : (picked?.kind === "catalogue" ? (picked.row.respirationRate ?? 0) : 0);

  return {
    commodity_name: name,
    moisture_pct: numOrNull(data.moisturePct) ?? moistureFallback,
    critical_moisture_pct: numOrNull(data.criticalMoisturePct),
    fat_oil_pct: numOrNull(data.fatPct) ?? fatFallback,
    ph: 6.5,
    respiration_rate: respires ? numOr(data.respirationRate, respirationFallback) : 0,
    desired_shelf_life_days: numOr(data.shelfLifeDays, 90),
    storage_temp_c: numOr(data.storageTempC, picked?.kind === "market" ? picked.row.storageHintC : 25),
    relative_humidity_pct: numOr(data.relativeHumidityPct, 65),
    storage_type: data.storageType,
    transport_duration_hrs: numOr(data.transportHours, 24),
    package_mass_g: numOr(data.fillWeightG, 200),
    package_area_m2: numOr(data.permeableAreaM2, 0.0437),
    package_volume_cm3: numOr(data.freeVolumeCm3, 618),
    prioritise: data.prioritise,
    allow_perforation: data.allowPerforation,
  };
}

/* ------------------------------------------------------------------------- */
/* The wizard                                                                 */
/* ------------------------------------------------------------------------- */

export function RecommendationWizard() {
  const reduced = useReducedMotion();
  const t = useTranslations("Dashboard");
  const steps: WizardStep[] = STEPS.map((step) => ({
    ...step,
    label: t(`steps.${step.id}`),
  }));
  const [current, setCurrent] = React.useState(0);
  const [data, setData] = React.useState<WizardData>(INITIAL_DATA);
  const [restored, setRestored] = React.useState(false);
  const [marketEntries, setMarketEntries] = React.useState<MarketProduct[] | null>(null);
  /** Submission is explicit: the answer appears only when Run is pressed, so
      step 4's own inputs are a real form rather than a step that vanishes on
      arrival. Navigating anywhere un-runs; only Run re-submits. */
  const [ran, setRan] = React.useState(false);

  // The market index is needed by buildRequest even when the dropdown is closed
  // (a restored selection, or a request built after picking and closing).
  React.useEffect(() => {
    let active = true;
    loadMarketIndex()
      .then((index) => active && setMarketEntries(index.entries))
      .catch(() => active && setMarketEntries(null));
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { current?: number; data?: Partial<WizardData> };
        if (typeof saved.current === "number") {
          setCurrent(Math.max(0, Math.min(steps.length - 1, saved.current)));
        }
        if (saved.data) setData({ ...INITIAL_DATA, ...saved.data });
      }
    } catch {
      /* private mode or corrupt state: start clean */
    } finally {
      setRestored(true);
    }
  }, []);

  React.useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ current, data }));
    } catch {
      /* storage unavailable; the session still works */
    }
  }, [current, data, restored]);

  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  /**
   * Picking a row autofills composition — from the IFCT catalogue, or from the
   * market SKU's label fat plus its archetype defaults (disclosed as such).
   */
  const pickCommodity = (id: string) => {
    set("commodityId", id);
    if (id.startsWith("market:")) {
      const code = id.slice("market:".length);
      const apply = (row: MarketProduct | undefined) => {
        if (!row) return;
        const hintTemp = row.storageHintC;
        const hintType: StorageType = hintTemp < 0 ? "frozen" : hintTemp <= 10 ? "chilled" : "ambient";
        setData((d) => ({
          ...d,
          commodityId: id,
          moisturePct: String(row.moisturePct),
          fatPct: row.fatPct != null ? String(row.fatPct) : "",
          criticalMoisturePct: row.criticalMoisturePct != null ? String(row.criticalMoisturePct) : "",
          respirationRate: row.respires ? String(row.respirationRate) : "",
          storageTempC: String(hintTemp),
          storageType: hintType,
        }));
      };

      const known = marketEntries?.find((product) => product.code === code);
      if (known) {
        apply(known);
        return;
      }

      /* The eager mount-time load can fail while the dropdown's own lazy load
         succeeds, which would leave this selection holding stale composition.
         Ask the loader directly instead of returning silently — it re-fetches
         after a failure. */
      loadMarketIndex()
        .then((index) => apply(index.entries.find((product) => product.code === code)))
        .catch(() => undefined);
      return;
    }
    const row = findCommodityById(id);
    if (!row) return;
    const knownCritical = CRITICAL_MOISTURE[row.id];
    setData((d) => ({
      ...d,
      commodityId: id,
      moisturePct: row.moisturePct != null ? String(row.moisturePct) : "",
      fatPct: row.fatPct != null ? String(row.fatPct) : "",
      criticalMoisturePct: knownCritical != null ? String(knownCritical) : "",
      respirationRate: row.respirationRate != null ? String(row.respirationRate) : "",
    }));
  };

  const error = stepError(current, data);
  const atEnd = current === steps.length - 1;
  const submitted = ran && atEnd && error === null && data.commodityId !== "";
  const step = STEPS[current];
  const picked = React.useMemo(
    () => resolvePicked(data.commodityId, marketEntries),
    [data.commodityId, marketEntries],
  );
  const pickedName =
    picked == null
      ? null
      : picked.kind === "market"
        ? `${picked.row.brand ? `${picked.row.brand.split(",")[0].trim()} ` : ""}${picked.row.name}`
        : picked.row.name;
  const regimeTitle =
    data.storageType === "ambient"
      ? t("recipe.ambientTitle")
      : data.storageType === "chilled"
        ? t("recipe.chilledTitle")
        : t("recipe.frozenTitle");
  const priorityTitle =
    data.prioritise === "barrier"
      ? t("recipe.barrierTitle")
      : data.prioritise === "cost"
        ? t("recipe.costTitle")
        : t("recipe.sustainabilityTitle");
  const request = React.useMemo(
    () => buildRequest(data, marketEntries),
    [data, marketEntries],
  );

  /** Every navigation clears the run flag — the answer on screen always
      belongs to exactly the inputs that produced it. */
  const goTo = (next: number) => {
    setRan(false);
    setCurrent(next);
  };

  const goNext = () => {
    if (error) return;
    goTo(Math.min(steps.length - 1, current + 1));
  };

  const run = () => {
    if (error) return;
    setRan(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* On run the flow is finished, not parked: every step reads as
            complete while the answer is on screen, which is the informative
            end-state the stepper was missing. */}
        <WizardStepper
          steps={steps}
          current={submitted ? steps.length : current}
          onStepClick={goTo}
        />

        {submitted ? (
          <ResultPanel request={request} onRevise={goTo} />
        ) : (
          <>
            {/* mode="wait": the outgoing step leaves before the incoming one
                arrives, so a step change reads as one directional motion —
                old slides left, new slides in from the right — instead of a
                cross-fade pile-up. The step card itself is deliberately not
                overflow-hidden: the commodity dropdown opens inside it. */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reduced
                    ? undefined
                    : { opacity: 0, x: -24, transition: { duration: 0.12, ease: "easeIn" } }
                }
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20"
              >
              {current === 0 && (
                <StepCard
                  stepNumber={1}
                  label={t("steps.commodity")}
                  title={t("recipe.titleCommodity")}
                  hint={t("hints.commodity")}
                  progress={stepProgress(0, data)}
                >
                  <CommodityCombobox value={data.commodityId} onChange={pickCommodity} />

                  {picked && (
                    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2/70 p-4">
                      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface">
                        <Thumb
                          src={
                            picked.kind === "catalogue"
                              ? commodityImageSrc(picked.row.id, picked.row.name, 80)
                              : picked.row.image
                          }
                          alt={pickedName ?? ""}
                          size={80}
                          fallback={<MaterialStack name={pickedName ?? ""} size={80} />}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Eyebrow>{t("recipe.heroEyebrow")}</Eyebrow>
                        <p className="mt-1 truncate text-[22px] font-bold tracking-tight text-fg">
                          {pickedName}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Chip>
                            {picked.kind === "catalogue"
                              ? CATEGORY_LABELS[picked.row.category]
                              : picked.row.arch}
                          </Chip>
                          <Chip>
                            {picked.row.respires
                              ? t("commodity.respiring")
                              : t("recipe.chipNonRespiring")}
                          </Chip>
                          <Chip>
                            {picked.kind === "market"
                              ? t("recipe.chipMarket")
                              : t("recipe.chipCatalogue")}
                          </Chip>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => set("commodityId", "")}
                        className="shrink-0 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg"
                      >
                        {t("commodity.change")}
                      </button>
                    </div>
                  )}

                  {data.commodityId && (
                    <div className="flex flex-col gap-3">
                      <Eyebrow>{t("recipe.compositionEyebrow")}</Eyebrow>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatInput
                          id="rec-moisture"
                          label={t("fields.moisture")}
                          unit="%"
                          value={data.moisturePct}
                          onChange={(v) => set("moisturePct", v)}
                          min={0}
                          max={100}
                          scaleMax={100}
                          icon={Droplets}
                        />
                        <StatInput
                          id="rec-fat"
                          label={t("fields.fat")}
                          unit="%"
                          value={data.fatPct}
                          onChange={(v) => set("fatPct", v)}
                          min={0}
                          max={100}
                          scaleMax={100}
                          icon={Beaker}
                        />
                        <StatInput
                          id="rec-respiration"
                          label={t("fields.respiration")}
                          unit="cm³/kg·h"
                          value={data.respirationRate}
                          onChange={(v) => set("respirationRate", v)}
                          min={0}
                          icon={Wind}
                          hint={
                            (picked?.kind === "market"
                              ? picked.row.respires
                              : isProduceCategory(findCommodityById(data.commodityId)?.category ?? "snack"))
                              ? undefined
                              : t("recipe.noteNonRespiring")
                          }
                        />
                      </div>
                      <p className="text-[11px] leading-relaxed text-fg-subtle">
                        {t("recipe.compositionNote")}
                      </p>
                    </div>
                  )}
                  {data.commodityId && (
                    <div
                      className={cn(
                        "rounded-2xl border p-4",
                        Number(data.moisturePct) > 20
                          ? "border-accent/30 bg-accent-soft"
                          : "border-line bg-surface-2/60",
                      )}
                    >
                      <Eyebrow className={Number(data.moisturePct) > 20 ? "text-accent" : undefined}>
                        {t("recipe.criticalEyebrow")}
                      </Eyebrow>
                      <p className="mt-1.5 max-w-[62ch] text-[12px] leading-relaxed text-fg-muted">
                        {Number(data.moisturePct) > 20
                          ? t("recipe.criticalNote")
                          : "Optional for dry foods — leave blank to use the documented aw = 0.60 safe-storage threshold, or enter a custom target."}
                      </p>
                      <StatInput
                        bare
                        className="mt-3"
                        id="rec-critical-moisture"
                        label={t("fields.criticalMoisture")}
                        unit="%"
                        value={data.criticalMoisturePct}
                        onChange={(v) => set("criticalMoisturePct", v)}
                        min={0}
                        max={100}
                        scaleMax={100}
                        placeholder={
                          Number(data.moisturePct) > 20
                            ? String(Math.max(1, Number(data.moisturePct) - 5))
                            : "7.0"
                        }
                      />
                    </div>
                  )}
                </StepCard>
              )}

              {current === 1 && (
                <StepCard
                  stepNumber={2}
                  label={t("steps.storage")}
                  title={t("recipe.titleStorage")}
                  hint={t("hints.storage")}
                  progress={stepProgress(1, data)}
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatInput
                      big
                      id="rec-shelf-life"
                      label={t("recipe.targetEyebrow")}
                      unit="day"
                      value={data.shelfLifeDays}
                      onChange={(v) => set("shelfLifeDays", v)}
                      min={1}
                      placeholder="21"
                      hint={t("recipe.noteShelf")}
                      icon={Calendar}
                    />
                    <StatInput
                      id="rec-temp"
                      label={t("fields.storageTemp")}
                      unit="°C"
                      value={data.storageTempC}
                      onChange={(v) => set("storageTempC", v)}
                      min={-30}
                      max={50}
                      placeholder="10"
                      hint={t("recipe.noteTemp")}
                      icon={Thermometer}
                    />
                    <StatInput
                      id="rec-rh"
                      label={t("fields.relativeHumidity")}
                      unit="%"
                      value={data.relativeHumidityPct}
                      onChange={(v) => set("relativeHumidityPct", v)}
                      min={1}
                      max={100}
                      placeholder="90"
                      hint={t("recipe.noteRh")}
                      scaleMax={100}
                      icon={Droplets}
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <Eyebrow>{t("recipe.regimeEyebrow")}</Eyebrow>
                      <span className="text-[11px] text-fg-subtle">{t("recipe.regimeNote")}</span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={t("fields.storageType")}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                    >
                      <SelectCard
                        selected={data.storageType === "ambient"}
                        onClick={() =>
                          setData((d) => {
                            const temp = Number(d.storageTempC);
                            const needsSync = d.storageTempC.trim() === "" || !Number.isFinite(temp) || temp <= 10;
                            return { ...d, storageType: "ambient", storageTempC: needsSync ? "25" : d.storageTempC };
                          })
                        }
                        icon={Sun}
                        title={t("recipe.ambientTitle")}
                        note={t("recipe.ambientNote")}
                      />
                      <SelectCard
                        selected={data.storageType === "chilled"}
                        onClick={() =>
                          setData((d) => {
                            const temp = Number(d.storageTempC);
                            const needsSync = d.storageTempC.trim() === "" || !Number.isFinite(temp) || temp < 0 || temp > 10;
                            return { ...d, storageType: "chilled", storageTempC: needsSync ? "4" : d.storageTempC };
                          })
                        }
                        icon={Thermometer}
                        title={t("recipe.chilledTitle")}
                        note={t("recipe.chilledNote")}
                      />
                      <SelectCard
                        selected={data.storageType === "frozen"}
                        onClick={() =>
                          setData((d) => {
                            const temp = Number(d.storageTempC);
                            const needsSync = d.storageTempC.trim() === "" || !Number.isFinite(temp) || temp >= 0;
                            return { ...d, storageType: "frozen", storageTempC: needsSync ? "-18" : d.storageTempC };
                          })
                        }
                        icon={Snowflake}
                        title={t("recipe.frozenTitle")}
                        note={t("recipe.frozenNote")}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatInput
                      id="rec-transport"
                      label={t("fields.transport")}
                      unit="h"
                      value={data.transportHours}
                      onChange={(v) => set("transportHours", v)}
                      min={0}
                      placeholder="24"
                      hint={t("recipe.noteTransport")}
                      icon={Truck}
                    />
                  </div>
                </StepCard>
              )}

              {current === 2 && (
                <StepCard
                  stepNumber={3}
                  label={t("steps.package")}
                  title={t("recipe.titlePackage")}
                  hint={t("hints.package")}
                  progress={stepProgress(2, data)}
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatInput
                      id="rec-fill"
                      label={t("fields.fillWeight")}
                      unit="g"
                      value={data.fillWeightG}
                      onChange={(v) => set("fillWeightG", v)}
                      min={1}
                      placeholder="200"
                      hint={t("recipe.noteFill")}
                      icon={Scale}
                    />
                    <StatInput
                      id="rec-area"
                      label={t("fields.permeableArea")}
                      unit="m²"
                      value={data.permeableAreaM2}
                      onChange={(v) => set("permeableAreaM2", v)}
                      min={0.001}
                      placeholder="0.0437"
                      hint={t("recipe.noteArea")}
                      icon={Ruler}
                    />
                    <StatInput
                      id="rec-volume"
                      label={t("fields.freeVolume")}
                      unit="cm³"
                      value={data.freeVolumeCm3}
                      onChange={(v) => set("freeVolumeCm3", v)}
                      min={1}
                      placeholder="618"
                      hint={t("recipe.noteVolume")}
                      icon={Package}
                    />
                  </div>
                </StepCard>
              )}

              {current === 3 && (
                <StepCard
                  stepNumber={4}
                  label={t("steps.preferences")}
                  title={t("recipe.titlePreferences")}
                  hint={t("hints.preferences")}
                  progress={1}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <Eyebrow>{t("recipe.priorityEyebrow")}</Eyebrow>
                      <span className="text-[11px] text-fg-subtle">{t("recipe.priorityNote")}</span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={t("fields.prioritise")}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                    >
                      <SelectCard
                        selected={data.prioritise === "barrier"}
                        onClick={() => set("prioritise", "barrier")}
                        icon={ShieldCheck}
                        title={t("recipe.barrierTitle")}
                        note={t("recipe.barrierNote")}
                      />
                      <SelectCard
                        selected={data.prioritise === "cost"}
                        onClick={() => set("prioritise", "cost")}
                        icon={Scale}
                        title={t("recipe.costTitle")}
                        note={t("recipe.costNote")}
                      />
                      <SelectCard
                        selected={data.prioritise === "sustainability"}
                        onClick={() => set("prioritise", "sustainability")}
                        icon={Leaf}
                        title={t("recipe.sustainabilityTitle")}
                        note={t("recipe.sustainabilityNote")}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface-2/60 p-4">
                    <Eyebrow>{t("recipe.advancedEyebrow")}</Eyebrow>
                    <div className="mt-2.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-fg">{t("fields.perforation")}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-fg-subtle">
                          {t("recipe.perforationNote")}
                        </p>
                      </div>
                      <Switch
                        id="rec-perforation"
                        checked={data.allowPerforation}
                        onChange={(v) => set("allowPerforation", v)}
                        label={data.allowPerforation ? "Allowed" : "Not allowed"}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface-2/70 p-4">
                    <Eyebrow>{t("recipe.runEyebrow")}</Eyebrow>
                    <p className="mt-1 text-[11px] text-fg-subtle">{t("recipe.runNote")}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Chip>{pickedName ?? "—"}</Chip>
                      <Chip>
                        <span className="num">{data.shelfLifeDays || "—"}</span> day
                      </Chip>
                      <Chip>{regimeTitle}</Chip>
                      <Chip>
                        <span className="num">{data.fillWeightG || "—"}</span> g
                      </Chip>
                      <Chip>
                        <span className="num">{data.storageTempC || "—"}</span> °C
                      </Chip>
                    </div>
                    <button
                      type="button"
                      onClick={run}
                      disabled={Boolean(error)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-fg transition-all duration-150 hover:bg-accent-deep active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45"
                    >
                      {t("recipe.runCta")}
                      <ArrowRight size={15} strokeWidth={2} />
                    </button>
                  </div>
                </StepCard>
              )}
              </motion.div>
            </AnimatePresence>

            {/* Nav row. The primary action only exists while there is a next
                step — the final step's action is the Run panel's button. */}
            <div className="flex items-center justify-between border-t border-line pt-5">
              <button
                type="button"
                onClick={() => goTo(Math.max(0, current - 1))}
                disabled={current === 0}
                className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-all duration-150 hover:text-fg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
              >
                {t("nav.back")}
              </button>
              {error ? (
                <span className="text-[11px] font-semibold text-refuse">{error}</span>
              ) : (
                <span className="text-[11px] font-medium text-fg-subtle">{t("nav.savedAsYouType")}</span>
              )}
              {!atEnd && (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={Boolean(error)}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-all duration-150 hover:bg-accent-deep active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
                >
                  {t("nav.continue")}
                  <Check size={14} strokeWidth={2} />
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <SummaryRail
        eyebrow={t("recipe.railEyebrow")}
        empty={t("recipe.railEmpty")}
        savedNote={t("recipe.railSaved")}
        className="lg:sticky lg:top-6 lg:w-60 lg:shrink-0"
        entries={[
          { label: t("commodity.label"), value: pickedName },
          {
            label: t("recipe.targetEyebrow"),
            value: data.shelfLifeDays.trim() !== "" ? `${data.shelfLifeDays} day` : null,
          },
          { label: t("recipe.regimeEyebrow"), value: regimeTitle },
          {
            label: t("fields.storageTemp"),
            value: data.storageTempC.trim() !== "" ? `${data.storageTempC} °C` : null,
          },
          {
            label: t("fields.fillWeight"),
            value: data.fillWeightG.trim() !== "" ? `${data.fillWeightG} g` : null,
          },
          { label: t("fields.prioritise"), value: priorityTitle },
        ]}
      />
    </div>
  );
}
