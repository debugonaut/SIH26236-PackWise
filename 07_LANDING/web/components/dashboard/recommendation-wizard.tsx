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
import { Check, Sprout, Thermometer, Layers, Gauge } from "@/components/ui/icon";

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

const STEPS: WizardStep[] = [
  { id: "commodity", label: "Commodity", icon: Sprout },
  { id: "storage", label: "Storage", icon: Thermometer },
  { id: "package", label: "Package", icon: Layers },
  { id: "preferences", label: "Preferences", icon: Gauge },
];

const STEP_HINTS: Record<string, string> = {
  commodity: "Search any food by English or Hindi name. Composition values come from the seeded IFCT 2017 catalogue and are editable if you have better numbers.",
  storage: "How long, and where? These drive the requirement: shelf life, temperature, humidity and transport duration.",
  package: "The pack geometry the barriers act through, in the units the engine expects.",
  preferences: "What matters most to you? Everything here has a default.",
};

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

  const picked = resolvePicked(value, marketIndex?.entries ?? null);
  const selected = picked?.kind === "catalogue" ? picked.row : undefined;
  const selectedMarket = picked?.kind === "market" ? picked.row : undefined;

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
        Commodity
        <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">
          English or Hindi — try &ldquo;kela&rdquo; or &ldquo;biscuit&rdquo;
        </span>
      </label>
      <div className="relative">
        {picked && !open ? (
          <div className="flex items-center gap-3 rounded-lg border border-accent/50 bg-accent-soft p-2">
            <Thumb
              src={
                selected
                  ? commodityImageSrc(selected.id, selected.name, 36)
                  : (selectedMarket?.image ?? null)
              }
              alt={selected?.name ?? selectedMarket?.name ?? ""}
              size={36}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-fg">
                {selected?.name ?? selectedMarket?.name}
              </p>
              <p className="truncate text-[11px] text-fg-subtle">
                {selected
                  ? commoditySubtitle(selected)
                  : selectedMarket
                    ? `${marketSubtitle(selectedMarket)} · from the market catalogue`
                    : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-md px-2 py-1 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg"
            >
              Change
            </button>
          </div>
        ) : (
          <input
            id="commodity-search"
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="commodity-listbox"
            autoComplete="off"
            placeholder="Search a food…"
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
              initial={false}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-xl"
            >
              {flatResults.length === 0 && (
                <li className="px-3 py-4 text-center text-[12px] text-fg-subtle">
                  {marketIndex
                    ? "No match in the catalogue or the market — try a brand like “Parle” or a food like “biscuit”"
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
                        {row.completeness === "FULL" ? " · validated" : " · moisture & fat on file"}
                      </span>
                    </span>
                    {row.respires && (
                      <span className="shrink-0 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-fg-muted">
                        respiring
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
/* Field primitives                                                           */
/* ------------------------------------------------------------------------- */

function FieldLabel({ htmlFor, label, plain }: { htmlFor: string; label: string; plain: string }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold text-fg">
      {label}
      <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">{plain}</span>
    </label>
  );
}

function TextField({
  id,
  label,
  plain,
  unit,
  value,
  onChange,
  min,
  max,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  plain: string;
  unit: string;
  value: string;
  onChange: (next: string) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} label={label} plain={plain} />
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step="any"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-line bg-surface px-3 pr-16 text-sm tabular-nums text-fg placeholder:text-fg-subtle/60 transition-colors focus:border-accent/60 focus:outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-fg-subtle">
          {unit}
        </span>
      </div>
      {hint && <p className="text-[10.5px] text-fg-subtle">{hint}</p>}
    </div>
  );
}

function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-fg">{legend}</span>
      <div
        role="radiogroup"
        aria-label={legend}
        className="grid items-center gap-1 rounded-lg border border-line bg-surface p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-2 py-1.5 text-center text-xs font-semibold capitalize transition-colors",
              value === option.value ? "bg-accent text-accent-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Validation and request building                                            */
/* ------------------------------------------------------------------------- */

function stepError(index: number, data: WizardData): string | null {
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));
  switch (index) {
    case 0:
      return data.commodityId ? null : "pick a commodity to continue";
    case 1: {
      if (!(num(data.shelfLifeDays) > 0)) return "shelf life must be a positive number of days";
      if (Number.isNaN(num(data.storageTempC))) return "storage temperature is required";
      const rh = num(data.relativeHumidityPct);
      if (!(rh >= 1 && rh <= 100)) return "relative humidity must be between 1 and 100%";
      return null;
    }
    case 2: {
      if (!(num(data.fillWeightG) > 0)) return "fill weight must be a positive mass";
      if (!(num(data.permeableAreaM2) > 0)) return "permeable area must be a positive area";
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
  };
}

/* ------------------------------------------------------------------------- */
/* The wizard                                                                 */
/* ------------------------------------------------------------------------- */

export function RecommendationWizard() {
  const reduced = useReducedMotion();
  const [current, setCurrent] = React.useState(0);
  const [data, setData] = React.useState<WizardData>(INITIAL_DATA);
  const [restored, setRestored] = React.useState(false);
  const [marketEntries, setMarketEntries] = React.useState<MarketProduct[] | null>(null);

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
          setCurrent(Math.max(0, Math.min(STEPS.length - 1, saved.current)));
        }
        if (saved.data) setData({ ...INITIAL_DATA, ...saved.data });
        setRestored(true);
      }
    } catch {
      /* private mode or corrupt state: start clean */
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
        setData((d) => ({
          ...d,
          commodityId: id,
          moisturePct: String(row.moisturePct),
          fatPct: row.fatPct != null ? String(row.fatPct) : d.fatPct,
          criticalMoisturePct: row.criticalMoisturePct != null ? String(row.criticalMoisturePct) : d.criticalMoisturePct,
          respirationRate: row.respires ? String(row.respirationRate) : "",
          storageTempC: String(row.storageHintC),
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
    setData((d) => ({
      ...d,
      commodityId: id,
      moisturePct: row.moisturePct != null ? String(row.moisturePct) : d.moisturePct,
      fatPct: row.fatPct != null ? String(row.fatPct) : d.fatPct,
      respirationRate:
        row.respirationRate != null ? String(row.respirationRate) : d.respirationRate,
    }));
  };

  const error = stepError(current, data);
  const atEnd = current === STEPS.length - 1;
  const submitted = atEnd && error === null && data.commodityId !== "";
  const step = STEPS[current];
  const request = React.useMemo(
    () => buildRequest(data, marketEntries),
    [data, marketEntries],
  );

  const goNext = () => {
    if (error) return;
    setCurrent((c) => Math.min(STEPS.length - 1, c + 1));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <WizardStepper steps={STEPS} current={current} onStepClick={setCurrent} />

      {/* The step content is deliberately not wrapped in a panel. A rounded,
          overflow-hidden card clipped the commodity dropdown the moment the
          list outgrew the fields — a panel that pans is a panel that cuts, and
          the fields already carry their own surfaces. */}
      <div className="flex flex-col">
        {submitted ? (
          <ResultPanel request={request} onRevise={setCurrent} />
        ) : (
          <>
            <motion.div
              key={step.id}
              initial={reduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 flex flex-col gap-5"
            >
              <p className="text-[13px] leading-relaxed text-fg-muted">{STEP_HINTS[step.id]}</p>

              {current === 0 && (
                <>
                  <CommodityCombobox value={data.commodityId} onChange={pickCommodity} />
                  {data.commodityId && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <TextField
                        id="rec-moisture"
                        label="Moisture"
                        plain="from the catalogue, editable"
                        unit="%"
                        value={data.moisturePct}
                        onChange={(v) => set("moisturePct", v)}
                        min={0}
                        max={95}
                      />
                      <TextField
                        id="rec-fat"
                        label="Fat / oil"
                        plain="from the catalogue, editable"
                        unit="%"
                        value={data.fatPct}
                        onChange={(v) => set("fatPct", v)}
                        min={0}
                        max={100}
                      />
                      <TextField
                        id="rec-respiration"
                        label="Respiration rate"
                        plain="fresh produce only"
                        unit="cm³/kg·h"
                        value={data.respirationRate}
                        onChange={(v) => set("respirationRate", v)}
                        min={0}
                        hint={
                          isProduceCategory(findCommodityById(data.commodityId)?.category ?? "snack")
                            ? undefined
                            : "not used for non-respiring foods"
                        }
                      />
                    </div>
                  )}
                  {data.commodityId && Number(data.moisturePct) > 20 && (
                    <TextField
                      id="rec-critical-moisture"
                      label="Critical moisture"
                      plain="moist foods need this — where quality is lost (staling, spoilage)"
                      unit="%"
                      value={data.criticalMoisturePct}
                      onChange={(v) => set("criticalMoisturePct", v)}
                      min={0}
                      max={95}
                      placeholder={
                        Number(data.moisturePct) > 20
                          ? String(Math.min(95, Number(data.moisturePct) + 2))
                          : undefined
                      }
                      hint="without it the engine refuses moist-food calculations rather than guessing"
                    />
                  )}
                </>
              )}

              {current === 1 && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <TextField
                      id="rec-shelf-life"
                      label="Shelf life"
                      plain="How long it must last"
                      unit="day"
                      value={data.shelfLifeDays}
                      onChange={(v) => set("shelfLifeDays", v)}
                      min={1}
                      placeholder="21"
                    />
                    <TextField
                      id="rec-temp"
                      label="Storage temperature"
                      plain="Cold chain or ambient"
                      unit="°C"
                      value={data.storageTempC}
                      onChange={(v) => set("storageTempC", v)}
                      min={-30}
                      max={50}
                      placeholder="10"
                    />
                    <TextField
                      id="rec-rh"
                      label="Relative humidity"
                      plain="Where it will sit"
                      unit="%"
                      value={data.relativeHumidityPct}
                      onChange={(v) => set("relativeHumidityPct", v)}
                      min={1}
                      max={100}
                      placeholder="90"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Segmented
                      legend="Storage type"
                      value={data.storageType}
                      onChange={(v) => set("storageType", v)}
                      options={[
                        { value: "ambient", label: "ambient" },
                        { value: "chilled", label: "chilled" },
                        { value: "frozen", label: "frozen" },
                      ]}
                    />
                    <TextField
                      id="rec-transport"
                      label="Transport duration"
                      plain="Total hours in transit"
                      unit="h"
                      value={data.transportHours}
                      onChange={(v) => set("transportHours", v)}
                      min={0}
                      placeholder="24"
                    />
                  </div>
                </>
              )}

              {current === 2 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <TextField
                    id="rec-fill"
                    label="Fill weight"
                    plain="Product mass inside the pack"
                    unit="g"
                    value={data.fillWeightG}
                    onChange={(v) => set("fillWeightG", v)}
                    min={1}
                    placeholder="200"
                  />
                  <TextField
                    id="rec-area"
                    label="Permeable area"
                    plain="Film area the product breathes through"
                    unit="m²"
                    value={data.permeableAreaM2}
                    onChange={(v) => set("permeableAreaM2", v)}
                    min={0.001}
                    placeholder="0.0437"
                  />
                  <TextField
                    id="rec-volume"
                    label="Free volume"
                    plain="Headspace gas volume"
                    unit="cm³"
                    value={data.freeVolumeCm3}
                    onChange={(v) => set("freeVolumeCm3", v)}
                    min={0}
                    placeholder="618"
                  />
                </div>
              )}

              {current === 3 && (
                <>
                  <Segmented
                    legend="Prioritise"
                    value={data.prioritise}
                    onChange={(v) => set("prioritise", v)}
                    options={[
                      { value: "barrier", label: "barrier" },
                      { value: "cost", label: "cost" },
                      { value: "sustainability", label: "sustainability" },
                    ]}
                  />
                  <div className="flex flex-col gap-2">
                    <span className="text-[13px] font-semibold text-fg">
                      Micro-perforation allowed
                      <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">
                        Defaults on for fresh produce
                      </span>
                    </span>
                    <Switch
                      id="rec-perforation"
                      checked={data.allowPerforation}
                      onChange={(v) => set("allowPerforation", v)}
                      label={data.allowPerforation ? "Allowed" : "Not allowed"}
                    />
                  </div>
                </>
              )}
            </motion.div>

            {/* Nav row */}
            <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
              <button
                type="button"
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-45"
              >
                Back
              </button>
              {error ? (
                <span className="text-[11px] font-semibold text-refuse">{error}</span>
              ) : (
                <span className="text-[11px] font-medium text-fg-subtle">saved as you type</span>
              )}
              <button
                type="button"
                onClick={goNext}
                disabled={Boolean(error)}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-deep disabled:pointer-events-none disabled:opacity-45"
              >
                {atEnd ? "Review request" : "Continue"}
                <Check size={14} strokeWidth={2} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
