"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Droplets, Package, Thermometer } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";
import { FoodCombobox } from "@/components/dashboard/food-combobox";
import {
  CATEGORIES,
  CATEGORY_DEFAULTS,
  CATEGORY_LABELS,
  CATEGORY_PLAIN,
  CRITICAL_MOISTURE,
  findCommodityById,
  isProduceCategory,
  type Commodity,
  type CommodityCategory,
} from "@/lib/commodities";
import type { RecommendRequest } from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* Form state                                                                  */
/* -------------------------------------------------------------------------- */

export type StorageType = "ambient" | "chilled" | "frozen";

/**
 * Numbers are held as strings. A half-typed value like `2.` or an empty field is
 * a real user state, and coercing it to a number early is how a form silently
 * sends a zero nobody meant.
 */
export type FormState = {
  commodityName: string;
  commodityId: string | null;
  category: CommodityCategory | "";
  moisture: string;
  criticalMoisture: string;
  fatOil: string;
  ph: string;
  respiration: string;
  shelfLifeDays: string;
  storageTempC: string;
  relativeHumidity: string;
  storageType: StorageType;
  transportHours: string;
  packageMassG: string;
  packageAreaCm2: string;
  packageVolumeCm3: string;
  /** field name → where the prefilled value came from. Cleared when edited. */
  prefilled: Record<string, string>;
};

export type FieldErrors = Record<string, string>;

/**
 * Every default here is the engine's own documented default
 * (`main.py` RecommendRequest): 25 °C, 65 % RH, ambient, 24 h, 200 g,
 * 0.0437 m² — the canonical 15 × 15 cm pouch. Nothing new was invented.
 */
export const EMPTY_FORM: FormState = {
  commodityName: "",
  commodityId: null,
  category: "",
  moisture: "",
  criticalMoisture: "",
  fatOil: "",
  ph: "6.5",
  respiration: "",
  shelfLifeDays: "180",
  storageTempC: "25",
  relativeHumidity: "65",
  storageType: "ambient",
  transportHours: "24",
  packageMassG: "200",
  packageAreaCm2: "437",
  packageVolumeCm3: "618",
  prefilled: {},
};

/* -------------------------------------------------------------------------- */
/* Small numeric helpers                                                       */
/* -------------------------------------------------------------------------- */

function blank(value: string): boolean {
  return value.trim() === "";
}

function numOrNull(value: string): number | null {
  if (blank(value)) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function numOr(value: string, fallback: number): number {
  const parsed = numOrNull(value);
  return parsed === null ? fallback : parsed;
}

function storageTypeForTemp(temp: number): StorageType {
  if (temp < 0) return "frozen";
  if (temp <= 10) return "chilled";
  return "ambient";
}

/* -------------------------------------------------------------------------- */
/* Catalogue → form                                                            */
/* -------------------------------------------------------------------------- */

/** Fills the form from a catalogue row. Every value stays editable afterwards. */
export function applyCommodity(form: FormState, row: Commodity): FormState {
  const from = `${row.name} · ${row.source}`;
  const critical = CRITICAL_MOISTURE[row.id];
  return {
    ...form,
    commodityName: row.name,
    commodityId: row.id,
    category: row.category,
    moisture: row.moisturePct === null ? form.moisture : String(row.moisturePct),
    fatOil: row.fatPct === null ? form.fatOil : String(row.fatPct),
    criticalMoisture: critical === undefined ? "" : String(critical),
    respiration: row.respirationRate === null ? "" : String(row.respirationRate),
    prefilled: {
      ...form.prefilled,
      commodityName: from,
      category: from,
      ...(row.moisturePct === null ? {} : { moisture: from }),
      ...(row.fatPct === null ? {} : { fatOil: from }),
      ...(critical === undefined ? {} : { criticalMoisture: from }),
      ...(row.respirationRate === null ? {} : { respiration: from }),
    },
  };
}

/**
 * The category table. Where no specific commodity has been chosen, the moisture
 * and fat medians of that category's seed rows are offered as a starting point,
 * and the form says so.
 */
export function applyCategory(form: FormState, category: CommodityCategory): FormState {
  const defaults = CATEGORY_DEFAULTS[category];
  const from = `typical ${CATEGORY_LABELS[category]} · median of ${defaults.sampleSize} seed rows`;
  const specific = form.commodityId ? findCommodityById(form.commodityId) : undefined;
  const keepSpecific = specific && specific.category === category;
  return {
    ...form,
    category,
    respiration: isProduceCategory(category) ? form.respiration : "",
    moisture: keepSpecific ? form.moisture : String(defaults.moisturePct),
    fatOil: keepSpecific ? form.fatOil : String(defaults.fatPct),
    prefilled: {
      ...form.prefilled,
      category: from,
      ...(keepSpecific ? {} : { moisture: from, fatOil: from }),
    },
  };
}

/** The values the engine's own default would apply, kept in the form's units. */
const TEMP_FOR_STORAGE: Record<StorageType, string> = {
  ambient: "25",
  chilled: "4",
  frozen: "-18",
};

/* -------------------------------------------------------------------------- */
/* Validation                                                                  */
/* -------------------------------------------------------------------------- */

function rangeError(
  label: string,
  value: string,
  min: number,
  max: number,
  unit: string,
  required = true,
): string | null {
  if (blank(value)) {
    return required ? `${label} is needed — this is one of the numbers the answer is built from.` : null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return `${label} must be a number.`;
  if (parsed < min || parsed > max) return `${label} must be between ${min} and ${max} ${unit}.`;
  return null;
}

/**
 * Only what the engine cannot proceed without, plus ranges it would answer R-07
 * or R-08 for. Anything softer is left to the engine's own refusal, which is the
 * behaviour this project is built around.
 */
export function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (blank(form.commodityName)) errors.commodityName = "Name the food, even roughly.";
  if (!form.category) errors.category = "Pick the closest category — it decides which path is used.";

  const moisture = rangeError("The moisture when packed", form.moisture, 0, 100, "%");
  if (moisture) errors.moisture = moisture;

  const critical = rangeError("The moisture when it fails", form.criticalMoisture, 0, 100, "%", false);
  if (critical) errors.criticalMoisture = critical;
  else if (!blank(form.moisture) && !blank(form.criticalMoisture) && form.moisture === form.criticalMoisture) {
    errors.criticalMoisture = "The failing level has to differ from the packed level, or no moisture can be gained at all.";
  }

  const fat = rangeError("Fat or oil", form.fatOil, 0, 100, "%", false);
  if (fat) errors.fatOil = fat;

  const ph = rangeError("pH", form.ph, 0, 14, "pH", false);
  if (ph) errors.ph = ph;

  if (isProduceCategory(form.category)) {
    const respiration = rangeError("The respiration rate", form.respiration, 0, 500, "cm³/(kg·h)");
    if (respiration) errors.respiration = respiration;
  }

  const shelf = rangeError("The shelf life", form.shelfLifeDays, 1, 1095, "days");
  if (shelf) errors.shelfLifeDays = shelf;

  const temp = rangeError("The storage temperature", form.storageTempC, -40, 60, "°C");
  if (temp) errors.storageTempC = temp;

  const rh = rangeError("The relative humidity", form.relativeHumidity, 1, 100, "%");
  if (rh) errors.relativeHumidity = rh;

  const transport = rangeError("The transport duration", form.transportHours, 0, 720, "hours", false);
  if (transport) errors.transportHours = transport;

  const mass = rangeError("The pack weight", form.packageMassG, 1, 50_000, "g");
  if (mass) errors.packageMassG = mass;

  const area = rangeError("The film area", form.packageAreaCm2, 10, 200_000, "cm²");
  if (area) errors.packageAreaCm2 = area;

  const volume = rangeError("The headspace", form.packageVolumeCm3, 1, 1_000_000, "cm³", false);
  if (volume) errors.packageVolumeCm3 = volume;

  return errors;
}

/* -------------------------------------------------------------------------- */
/* Form → request                                                              */
/* -------------------------------------------------------------------------- */

export function toRequest(form: FormState): RecommendRequest {
  const produce = isProduceCategory(form.category);
  return {
    commodity_name: blank(form.commodityName) ? "Generic Commodity" : form.commodityName.trim(),
    moisture_pct: numOrNull(form.moisture),
    critical_moisture_pct: numOrNull(form.criticalMoisture),
    fat_oil_pct: numOr(form.fatOil, 0),
    ph: numOr(form.ph, 6.5),
    respiration_rate: produce ? numOr(form.respiration, 0) : 0,
    desired_shelf_life_days: numOr(form.shelfLifeDays, 180),
    storage_temp_c: numOr(form.storageTempC, 25),
    relative_humidity_pct: numOr(form.relativeHumidity, 65),
    storage_type: form.storageType,
    transport_duration_hrs: numOr(form.transportHours, 24),
    package_mass_g: numOr(form.packageMassG, 200),
    // The form collects cm²; the contract is m². One conversion, in one place.
    package_area_m2: numOr(form.packageAreaCm2, 437) / 10_000,
    package_volume_cm3: numOr(form.packageVolumeCm3, 618),
  };
}

/**
 * What the request left out, in the user's words. Shown with the answer so the
 * shortlist is never read as more certain than it is.
 *
 * A refusal that stopped before the physics ran made no assumption at all, so it
 * gets no notes: the refusal itself already names what is missing. Saying "the
 * engine took fat as 0 %" beside an R-02 would be a lie about what happened.
 */
export function requestNotes(request: RecommendRequest, form: FormState, status: string): string[] {
  if (status === "R-02_MISSING_PRODUCT_PARAMETER") return [];

  const notes: string[] = [];

  if (blank(form.fatOil)) {
    notes.push(
      "You did not give a fat or oil content, so the engine took it as 0 %. The grease-resistance filter therefore did not run — a film that softens against oil can still appear below.",
    );
  }
  if (isProduceCategory(form.category) && (request.respiration_rate ?? 0) <= 0) {
    notes.push(
      "No respiration rate was supplied, so the engine used the moisture path instead of the produce (MAP) path. A produce recommendation is only meaningful with a respiration rate.",
    );
  }
  if (blank(form.criticalMoisture)) {
    notes.push(
      "You left the failing moisture level blank. Where it can, the engine substitutes the safe-storage threshold at water activity 0.60 (about 7 % for a dry product) and says so in the warnings below.",
    );
  }
  return notes;
}

/* -------------------------------------------------------------------------- */
/* Examples                                                                    */
/* -------------------------------------------------------------------------- */

export type Preset = {
  id: string;
  label: string;
  blurb: string;
  form: FormState;
};

const biscuitRow = findCommodityById("BISCUIT_PLAIN");
const guavaRow = findCommodityById("GUAVA_BARUIPUR");

/**
 * Both presets come from documented values, not from taste. This is why they are
 * worth clicking: the first reproduces the worked example the whole project's
 * headline number comes from, and the second exercises the produce path.
 */
export const PRESETS: Preset[] = [
  {
    id: "biscuit",
    label: "A 200 g biscuit pack",
    blurb:
      "The worked example behind 0.51 g/(m²·day): 2 % → 4 % moisture, 180 days. IFCT 2017 lists a plain biscuit at 3.0 % water and 14.7 % fat.",
    form: {
      ...(biscuitRow ? applyCommodity(EMPTY_FORM, biscuitRow) : EMPTY_FORM),
      moisture: "2",
      criticalMoisture: "4",
      shelfLifeDays: "180",
      storageTempC: "25",
      relativeHumidity: "65",
      storageType: "ambient",
      transportHours: "24",
      packageMassG: "200",
      packageAreaCm2: "437",
      packageVolumeCm3: "618",
      prefilled: { moisture: "PHYSICS_SPEC.md §2.2 worked example" },
    },
  },
  {
    id: "guava",
    label: "A 1 kg guava punnet",
    blurb:
      "Guava cv. Baruipur at 10 °C: 14.5 cm³/(kg·h) measured respiration (P02), 21 days, 722 cm² of film. Returns an equilibrium gas mix.",
    form: {
      ...(guavaRow ? applyCommodity(EMPTY_FORM, guavaRow) : EMPTY_FORM),
      moisture: "82",
      criticalMoisture: "88",
      fatOil: "0.6",
      ph: "4.1",
      respiration: "14.5",
      shelfLifeDays: "21",
      storageTempC: "10",
      relativeHumidity: "90",
      storageType: "chilled",
      transportHours: "12",
      packageMassG: "1000",
      packageAreaCm2: "722",
      packageVolumeCm3: "618",
      prefilled: {},
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Field furniture                                                             */
/* -------------------------------------------------------------------------- */

const CONTROL =
  "w-full rounded-lg border bg-surface-2/70 px-3 py-2.5 text-[13px] text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20 disabled:opacity-60";

function inputClass(invalid?: boolean) {
  return cn(CONTROL, invalid ? "border-error" : "border-line");
}

function Field({
  id,
  label,
  hint,
  error,
  from,
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  from?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className="text-[13px] leading-tight font-medium text-fg">
        {label}
        {hint ? <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">{hint}</span> : null}
      </label>
      <div className="mt-2">{children}</div>
      {from ? (
        <span className="mt-1.5 inline-flex items-center gap-1 self-start rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] tracking-wide text-fg-subtle uppercase">
          prefilled · <span className="normal-case">{from}</span>
        </span>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[11px] leading-snug text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function NumberInput({
  id,
  value,
  onChange,
  unit,
  placeholder,
  step,
  invalid,
  min,
  max,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  unit?: string;
  placeholder?: string;
  step?: string;
  invalid?: boolean;
  min?: number;
  max?: number;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        min={min}
        max={max}
        step={step ?? "any"}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClass(invalid), "num pr-12")}
      />
      {unit ? (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-fg-subtle">
          {unit}
        </span>
      ) : null}
    </div>
  );
}

function Group({
  icon,
  title,
  note,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-accent">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold tracking-tight text-fg">{title}</h3>
          {note ? <p className="mt-0.5 text-[11.5px] leading-relaxed text-fg-subtle">{note}</p> : null}
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* The form                                                                    */
/* -------------------------------------------------------------------------- */

export function RequirementForm({
  form,
  errors,
  loading,
  onChange,
  onReplace,
  onSubmit,
  onReset,
}: {
  form: FormState;
  errors: FieldErrors;
  loading: boolean;
  onChange: (patch: Partial<FormState>, editedField?: string) => void;
  onReplace: (next: FormState) => void;
  onSubmit: () => void;
  onReset: () => void;
}) {
  const produce = isProduceCategory(form.category);
  const categoryDefaults = form.category ? CATEGORY_DEFAULTS[form.category] : null;
  const hasErrors = Object.keys(errors).length > 0;
  const [showPack, setShowPack] = React.useState(true);

  const set = (field: keyof FormState) => (value: string) => onChange({ [field]: value } as Partial<FormState>, field);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="rounded-card border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Tag tone="accent">Step 1 · what you are packing</Tag>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-fg">
            Describe the food and how it is stored
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer text-[11.5px] text-fg-muted underline underline-offset-2 hover:text-fg"
        >
          Clear the form
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-6">
        {/* ---------------------------------------------------------------- */}
        <Group
          icon={<Droplets size={13} />}
          title="The food itself"
          note="Pick a food from the seed and the numbers below fill in from the database. Type something it does not know and you simply enter the values yourself — the engine takes any product name."
        >
          <Field
            id="commodityName"
            label="What are you packing?"
            hint="Free text. Search the 44 commodities in the seed, or type your own."
            error={errors.commodityName}
            from={form.prefilled.commodityName}
            className="sm:col-span-2"
          >
            <FoodCombobox
              id="commodityName"
              value={form.commodityName}
              selectedId={form.commodityId}
              invalid={Boolean(errors.commodityName)}
              onText={(text) =>
                onChange({ commodityName: text, commodityId: null }, "commodityName")
              }
              onPick={(row) => onReplace(applyCommodity(form, row))}
              onClear={() =>
                onReplace({
                  ...form,
                  commodityId: null,
                  prefilled: { ...form.prefilled, commodityName: "" as string },
                })
              }
            />
          </Field>

          <Field
            id="category"
            label="Closest category"
            hint="Decides which failure mode the engine reasons about."
            error={errors.category}
            from={form.prefilled.category}
          >
            <div className="relative">
              <select
                id="category"
                value={form.category}
                aria-invalid={Boolean(errors.category) || undefined}
                onChange={(event) =>
                  onReplace(applyCategory(form, event.target.value as CommodityCategory))
                }
                className={cn(inputClass(Boolean(errors.category)), "appearance-none pr-9")}
              >
                <option value="">Choose a category…</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-fg-subtle"
              >
                <ChevronDown size={14} />
              </span>
            </div>
          </Field>

          <Field
            id="ph"
            label="pH"
            hint="Not asked for by the moisture path yet. Leave at 6.5 if you do not know it."
            error={errors.ph}
            from={form.prefilled.ph}
          >
            <NumberInput id="ph" value={form.ph} onChange={set("ph")} min={0} max={14} invalid={Boolean(errors.ph)} />
          </Field>

          {categoryDefaults ? (
            <p className="text-[11.5px] leading-relaxed text-fg-subtle sm:col-span-2">
              {CATEGORY_PLAIN[categoryDefaults.category]}
            </p>
          ) : null}

          <Field
            id="moisture"
            label="Moisture when it is packed"
            hint="The product's own water content, as a percentage."
            error={errors.moisture}
            from={form.prefilled.moisture}
          >
            <NumberInput
              id="moisture"
              value={form.moisture}
              onChange={set("moisture")}
              unit="%"
              min={0}
              max={100}
              invalid={Boolean(errors.moisture)}
            />
          </Field>

          <Field
            id="criticalMoisture"
            label="Moisture when it has failed"
            hint={
              produce
                ? "For fresh produce this is the lower limit you will still sell. Left blank, the engine refuses rather than guessing."
                : "The level where crispness or texture is lost. Left blank, the engine falls back to the water-activity 0.60 threshold and says so."
            }
            error={errors.criticalMoisture}
            from={form.prefilled.criticalMoisture}
          >
            <NumberInput
              id="criticalMoisture"
              value={form.criticalMoisture}
              onChange={set("criticalMoisture")}
              unit="%"
              min={0}
              max={100}
              invalid={Boolean(errors.criticalMoisture)}
            />
          </Field>

          <Field
            id="fatOil"
            label="Fat or oil content"
            hint="Above 15 % the engine refuses films that soften against grease."
            error={errors.fatOil}
            from={form.prefilled.fatOil}
          >
            <NumberInput
              id="fatOil"
              value={form.fatOil}
              onChange={set("fatOil")}
              unit="%"
              min={0}
              max={100}
              invalid={Boolean(errors.fatOil)}
            />
          </Field>

          {produce ? (
            <Field
              id="respiration"
              label="Respiration rate"
              hint="cm³ of oxygen per kg per hour at your storage temperature. Enter 0 to skip the produce path."
              error={errors.respiration}
              from={form.prefilled.respiration}
            >
              <NumberInput
                id="respiration"
                value={form.respiration}
                onChange={set("respiration")}
                unit="cm³/kg·h"
                min={0}
                invalid={Boolean(errors.respiration)}
              />
            </Field>
          ) : (
            <Field
              id="shelfLifeDays"
              label="Shelf life you need"
              hint="Days from packing to the last day it must still be good."
              error={errors.shelfLifeDays}
            >
              <NumberInput
                id="shelfLifeDays"
                value={form.shelfLifeDays}
                onChange={set("shelfLifeDays")}
                unit="days"
                min={1}
                max={1095}
                invalid={Boolean(errors.shelfLifeDays)}
              />
            </Field>
          )}

          {produce ? (
            <Field
              id="shelfLifeDays"
              label="Shelf life you need"
              hint="Days from packing to the last day it must still be sellable."
              error={errors.shelfLifeDays}
            >
              <NumberInput
                id="shelfLifeDays"
                value={form.shelfLifeDays}
                onChange={set("shelfLifeDays")}
                unit="days"
                min={1}
                max={1095}
                invalid={Boolean(errors.shelfLifeDays)}
              />
            </Field>
          ) : null}
        </Group>

        {/* ---------------------------------------------------------------- */}
        <Group
          icon={<Thermometer size={13} />}
          title="Where it is stored"
          note="The temperature and humidity the product actually lives in, not the ones on the label."
        >
          <Field
            id="storageType"
            label="Storage type"
            hint="Choosing one sets a representative temperature you can still change."
            error={errors.storageType}
          >
            <div className="grid grid-cols-3 gap-2">
              {(["ambient", "chilled", "frozen"] as StorageType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    onChange({ storageType: type, storageTempC: TEMP_FOR_STORAGE[type] }, "storageType")
                  }
                  className={cn(
                    "cursor-pointer rounded-lg border px-2 py-2 text-[11.5px] font-semibold capitalize transition-colors",
                    form.storageType === type
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-line bg-surface-2 text-fg-muted hover:text-fg",
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </Field>

          <Field
            id="storageTempC"
            label="Storage temperature"
            hint="Below 0 °C counts as frozen; 0–10 °C counts as chilled."
            error={errors.storageTempC}
            from={form.prefilled.storageTempC}
          >
            <NumberInput
              id="storageTempC"
              value={form.storageTempC}
              onChange={(value) => {
                const parsed = Number(value);
                onChange(
                  {
                    storageTempC: value,
                    ...(value === "" || !Number.isFinite(parsed)
                      ? {}
                      : { storageType: storageTypeForTemp(parsed) }),
                  },
                  "storageTempC",
                );
              }}
              unit="°C"
              min={-40}
              max={60}
              invalid={Boolean(errors.storageTempC)}
            />
          </Field>

          <Field
            id="relativeHumidity"
            label="Relative humidity"
            hint="How damp the air around the pack is."
            error={errors.relativeHumidity}
            from={form.prefilled.relativeHumidity}
          >
            <NumberInput
              id="relativeHumidity"
              value={form.relativeHumidity}
              onChange={set("relativeHumidity")}
              unit="%"
              min={1}
              max={100}
              invalid={Boolean(errors.relativeHumidity)}
            />
          </Field>

          <Field
            id="transportHours"
            label="Transport duration"
            hint="Hours in transit, if the pack travels before it is sold."
            error={errors.transportHours}
          >
            <NumberInput
              id="transportHours"
              value={form.transportHours}
              onChange={set("transportHours")}
              unit="h"
              min={0}
              max={720}
              invalid={Boolean(errors.transportHours)}
            />
          </Field>
        </Group>

        {/* ---------------------------------------------------------------- */}
        <section className="border-t border-line pt-5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-accent">
              <Package size={13} />
            </span>
            <div className="min-w-0">
              <h3 className="text-[13px] font-semibold tracking-tight text-fg">The pack it goes in</h3>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-fg-subtle">
                These three set the size of the number: the same food in a smaller pack gets a stricter
                ceiling. They start at the project's reference pouch.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPack((open) => !open)}
              aria-expanded={showPack}
              className="ml-auto cursor-pointer text-[11.5px] text-fg-muted underline underline-offset-2 hover:text-fg"
            >
              {showPack ? "Hide" : "Show"}
            </button>
          </div>

          {showPack ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field
                id="packageMassG"
                label="How much is inside"
                error={errors.packageMassG}
                from={form.prefilled.packageMassG}
              >
                <NumberInput
                  id="packageMassG"
                  value={form.packageMassG}
                  onChange={set("packageMassG")}
                  unit="g"
                  min={1}
                  invalid={Boolean(errors.packageMassG)}
                />
              </Field>

              <Field
                id="packageAreaCm2"
                label="Film area"
                hint="The part of the pack moisture can pass through."
                error={errors.packageAreaCm2}
                from={form.prefilled.packageAreaCm2}
              >
                <NumberInput
                  id="packageAreaCm2"
                  value={form.packageAreaCm2}
                  onChange={set("packageAreaCm2")}
                  unit="cm²"
                  min={10}
                  invalid={Boolean(errors.packageAreaCm2)}
                />
              </Field>

              <Field
                id="packageVolumeCm3"
                label="Headspace"
                hint="Free air inside the pack. Only the produce path uses it."
                error={errors.packageVolumeCm3}
              >
                <NumberInput
                  id="packageVolumeCm3"
                  value={form.packageVolumeCm3}
                  onChange={set("packageVolumeCm3")}
                  unit="cm³"
                  min={1}
                  invalid={Boolean(errors.packageVolumeCm3)}
                />
              </Field>
            </div>
          ) : null}
        </section>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <Button type="submit" size="md" hover="press" loading={loading} disabled={loading}>
          Work out the requirement
        </Button>
        <span className="text-[11.5px] text-fg-subtle">
          {hasErrors
            ? "Some fields still need a value."
            : "Nothing is sent until you press this."}
        </span>
      </div>
    </form>
  );
}
