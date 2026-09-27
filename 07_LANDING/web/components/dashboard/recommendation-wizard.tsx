"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { WizardStepper, type WizardStep } from "@/components/ui/wizard-stepper";
import { Switch } from "@/components/theme/theme-toggle";
import { ResultPanel } from "@/components/dashboard/result-panel";
import {
  Check,
  Droplets,
  Gauge,
  Layers,
  Sprout,
  Thermometer,
} from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   RecommendationWizard — the dashboard's working content.

   Four steps map one-to-one onto the POST /api/v1/recommend request groups in
   02_ENGINEERING/API_CONTRACT.md §4: commodity → requirement → package →
   preferences. The wizard is presentation only: it collects, validates per
   step, persists to localStorage, and finally reviews the exact request the
   engine will receive. No number is computed here — the computing half owns
   that, and NFR-1 (determinism) starts at the boundary.

   The commodity list is a placeholder until GET /commodities exists; the
   contract's completeness flags will slot into these options.
--------------------------------------------------------------------------- */

const STORAGE_KEY = "sih26236-wizard-v1";

type StorageType = "ambient" | "chilled" | "frozen";
type Priority = "barrier" | "cost" | "sustainability";

export type WizardData = {
  commodityId: string;
  // requirement (API §4)
  shelfLifeDays: string;
  storageTempC: string;
  relativeHumidityPct: string;
  storageType: StorageType;
  transportConditions: string;
  // package (API §4)
  fillWeightKg: string;
  permeableAreaM2: string;
  freeVolumeCm3: string;
  // preferences (API §4)
  prioritise: Priority;
  allowPerforation: boolean;
  sustainabilityMinRating: string;
};

const INITIAL_DATA: WizardData = {
  commodityId: "",
  shelfLifeDays: "",
  storageTempC: "",
  relativeHumidityPct: "",
  storageType: "ambient",
  transportConditions: "road_secondary",
  fillWeightKg: "",
  permeableAreaM2: "",
  freeVolumeCm3: "",
  prioritise: "barrier",
  allowPerforation: true,
  sustainabilityMinRating: "",
};

/* Placeholder until GET /commodities is live (contract §3). */
const COMMODITIES: { id: string; name: string; note: string }[] = [
  { id: "strawberry", name: "Strawberry", note: "fresh, respiring" },
  { id: "guava", name: "Guava", note: "fresh, respiring" },
  { id: "potato", name: "Potato", note: "fresh, respiring" },
  { id: "biscuit-wheat", name: "Wheat biscuit", note: "dry, moisture-limited" },
  { id: "milk-powder", name: "Milk powder", note: "dry, hygroscopic" },
  { id: "groundnut", name: "Groundnut", note: "oilseed, oxidation-limited" },
];

const STEPS: WizardStep[] = [
  { id: "commodity", label: "Commodity", icon: Sprout },
  { id: "storage", label: "Storage", icon: Thermometer },
  { id: "package", label: "Package", icon: Layers },
  { id: "preferences", label: "Preferences", icon: Gauge },
];

const STEP_HINTS: Record<string, string> = {
  commodity: "What are you packing? The system pulls the commodity's known properties and names what is missing rather than guessing.",
  storage: "How long, and where? These drive the requirement: shelf life, temperature, humidity and the transport roughness.",
  package: "The pack geometry the barriers act through. Free volume matters for the moisture and MAP paths; leave it blank if unknown.",
  preferences: "What matters most to you? Everything here has a default; nothing is required.",
};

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
  required,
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
  required?: boolean;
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
          required={required}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-line bg-surface px-3 pr-16 text-sm tabular-nums text-fg placeholder:text-fg-subtle/60 transition-colors focus:border-accent/60 focus:outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-fg-subtle">
          {unit}
        </span>
      </div>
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
      <span className="text-[13px] font-semibold text-fg">
        {legend}
      </span>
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
              value === option.value
                ? "bg-accent text-accent-fg"
                : "text-fg-muted hover:text-fg",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectField({
  id,
  label,
  plain,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  plain: string;
  value: string;
  onChange: (next: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} label={label} plain={plain} />
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg border border-line bg-surface px-3 text-sm font-medium text-fg transition-colors focus:border-accent/60 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Per-step validation — mirrors the contract's required flags                */
/* ------------------------------------------------------------------------- */

function stepError(index: number, data: WizardData): string | null {
  const num = (v: string) => v.trim() === "" ? NaN : Number(v);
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
      if (!(num(data.fillWeightKg) > 0)) return "fill weight must be a positive mass";
      if (!(num(data.permeableAreaM2) > 0)) return "permeable area must be a positive area";
      return null;
    }
    default:
      return null;
  }
}

function buildRequest(data: WizardData) {
  return {
    commodity: { id: data.commodityId },
    requirement: {
      shelf_life: { value: Number(data.shelfLifeDays), unit: "day" },
      storage_temperature: { value: Number(data.storageTempC), unit: "degC" },
      relative_humidity: { value: Number(data.relativeHumidityPct), unit: "%" },
      storage_type: data.storageType,
      transport_conditions: data.transportConditions,
    },
    package: {
      fill_weight: { value: Number(data.fillWeightKg), unit: "kg" },
      permeable_area: { value: Number(data.permeableAreaM2), unit: "m2" },
      ...(data.freeVolumeCm3.trim() !== ""
        ? { free_volume: { value: Number(data.freeVolumeCm3), unit: "cm3" } }
        : {}),
    },
    preferences: {
      prioritise: data.prioritise,
      allow_perforation: data.allowPerforation,
      ...(data.sustainabilityMinRating.trim() !== ""
        ? { sustainability_min_rating: Number(data.sustainabilityMinRating) }
        : {}),
    },
    options: { include_eliminations: true, include_sensitivity: true },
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

  // Restore once on mount; stay off the wire afterwards.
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

  const error = stepError(current, data);
  const atEnd = current === STEPS.length - 1;
  const submitted = atEnd && error === null && data.commodityId !== "";
  const step = STEPS[current];
  // Stable identity: ResultPanel re-runs the engine only when inputs change.
  const request = React.useMemo(() => buildRequest(data), [data]);

  const goNext = () => {
    if (error) return;
    setCurrent((c) => Math.min(STEPS.length - 1, c + 1));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <WizardStepper steps={STEPS} current={current} onStepClick={setCurrent} />

      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
        {submitted ? (
          /* -------------------------------------------------- Engine results */
          <ResultPanel request={request} onRevise={setCurrent} />
        ) : (
          /* ------------------------------------------------------ Step panel */
          <>
            <motion.div
              key={step.id}
              initial={reduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5 p-5 sm:p-6"
            >
              <p className="text-[13px] leading-relaxed text-fg-muted">
                {STEP_HINTS[step.id]}
              </p>

              {current === 0 && (
                <fieldset className="flex flex-col gap-2">
                  <legend className="text-[13px] font-medium text-fg">Commodity</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {COMMODITIES.map((commodity) => (
                      <button
                        key={commodity.id}
                        type="button"
                        onClick={() => set("commodityId", commodity.id)}
                        aria-pressed={data.commodityId === commodity.id}
                        className={cn(
                          "flex flex-col items-start gap-0.5 rounded-xl border p-3 text-left transition-all duration-200",
                          data.commodityId === commodity.id
                            ? "border-accent bg-accent-soft"
                            : "border-line bg-surface-2 hover:border-line-strong",
                        )}
                      >
                        <span className="text-[13px] font-semibold text-fg">{commodity.name}</span>
                        <span className="text-[11px] text-fg-subtle">{commodity.note}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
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
                      required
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
                      required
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
                      required
                    />
                  </div>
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
                  <SelectField
                    id="rec-transport"
                    label="Transport conditions"
                    plain="Mechanical roughness the pack must survive"
                    value={data.transportConditions}
                    onChange={(v) => set("transportConditions", v)}
                    options={[
                      { value: "road_secondary", label: "Road — secondary distribution" },
                      { value: "road_primary", label: "Road — primary long-haul" },
                      { value: "rail", label: "Rail" },
                      { value: "air", label: "Air freight" },
                      { value: "sea", label: "Sea freight" },
                    ]}
                  />
                </>
              )}

              {current === 2 && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      id="rec-fill"
                      label="Fill weight"
                      plain="Product mass inside the pack"
                      unit="kg"
                      value={data.fillWeightKg}
                      onChange={(v) => set("fillWeightKg", v)}
                      min={0.01}
                      placeholder="1.00"
                      required
                    />
                    <TextField
                      id="rec-area"
                      label="Permeable area"
                      plain="Film area the product breathes through"
                      unit="m²"
                      value={data.permeableAreaM2}
                      onChange={(v) => set("permeableAreaM2", v)}
                      min={0.001}
                      placeholder="0.0722"
                      required
                    />
                  </div>
                  <TextField
                    id="rec-volume"
                    label="Free volume"
                    plain="Headspace gas volume — used by the moisture and MAP paths"
                    unit="cm³"
                    value={data.freeVolumeCm3}
                    onChange={(v) => set("freeVolumeCm3", v)}
                    min={0}
                    placeholder="618"
                  />
                </>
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
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-medium text-fg">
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
                    <TextField
                      id="rec-sustainability"
                      label="Sustainability floor"
                      plain="Minimum rating 1–5, blank for no floor"
                      unit="/ 5"
                      value={data.sustainabilityMinRating}
                      onChange={(v) => set("sustainabilityMinRating", v)}
                      min={1}
                      max={5}
                      placeholder="3"
                    />
                  </div>
                </>
              )}
            </motion.div>

            {/* Nav row */}
            <div className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-6">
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
