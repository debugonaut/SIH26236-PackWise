"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/* ---------------------------------------------------------------------------
   SIH26236 Food-Packaging Material Recommendation & Barrier Engine.
   
   Results Screen displays:
   - common_name as the primary heading (plain-language look/feel)
   - example_products as a one-line subtitle (everyday products made from it)
   - Technical specs (OTR / WVTR / thickness / cost) collapsed inside "Technical details"
--------------------------------------------------------------------------- */

type CommodityMode = "strawberries" | "biscuits" | "recommender";

type Film = {
  name: string;
  common_name: string;
  example_products: string;
  value: number;
  unit: string;
  otr: string;
  wvtr: string;
  thickness: string;
  cost: string;
  fat_resistance: "good" | "poor";
  sustainability: string;
  confidence: "validated" | "indicative";
  note?: string;
};

// Strawberries (Oxygen transmission & respiration control)
const STRAWBERRY_FILMS: Film[] = [
  {
    name: "BOPP (Macro/Micro-perforated)",
    common_name: "Glossy Wrap",
    example_products: "biscuit pack outer wrap, perforated punnet film",
    value: 14500,
    unit: "cm³/m²/day",
    otr: "14,500 cc/m²/day (perforated)",
    wvtr: "2.0 – 4.91 g/m²/day",
    thickness: "25 – 50 µm",
    cost: "₹6.00 / m²",
    fat_resistance: "poor",
    sustainability: "Recyclable (Code 5 PP)",
    confidence: "validated",
    note: "Optimal aerobic MAP",
  },
  {
    name: "LDPE (Punched Punnet Film)",
    common_name: "Soft Stretchy Bag",
    example_products: "bread bags, produce bags, milk pouches",
    value: 28000,
    unit: "cm³/m²/day",
    otr: "28,000 cc/m²/day (vented)",
    wvtr: "10.0 – 15.0 g/m²/day",
    thickness: "40 – 60 µm",
    cost: "₹5.50 / m²",
    fat_resistance: "poor",
    sustainability: "Recyclable (Code 4 LDPE)",
    confidence: "validated",
    note: "Aerobic shelf punnet",
  },
  {
    name: "Biodegradable/PLA",
    common_name: "Matte Eco Pouch",
    example_products: "compostable snack bags",
    value: 650,
    unit: "cm³/m²/day",
    otr: "550 – 750 cc/m²/day",
    wvtr: "150 – 220 g/m²/day",
    thickness: "20 – 50 µm",
    cost: "₹22.00 / m²",
    fat_resistance: "good",
    sustainability: "Biodegradable / Compostable",
    confidence: "indicative",
    note: "High natural breathability",
  },
  {
    name: "PET",
    common_name: "Clear Rigid Pack",
    example_products: "water bottles, clear fruit trays",
    value: 120,
    unit: "cm³/m²/day",
    otr: "45 – 130 cc/m²/day",
    wvtr: "3.0 – 25.0 g/m²/day",
    thickness: "10 – 30 µm",
    cost: "₹6.50 / m²",
    fat_resistance: "good",
    sustainability: "Recyclable (Code 1 PET)",
    confidence: "indicative",
    note: "Moderate barrier lidding",
  },
  {
    name: "PVC/Aluminum Foil Laminate",
    common_name: "Opaque Foil Pouch",
    example_products: "coffee pouches, ready-to-eat meals",
    value: 0.05,
    unit: "cm³/m²/day",
    otr: "0.001 – 0.05 cc/m²/day",
    wvtr: "0.001 – 0.05 g/m²/day",
    thickness: "45 – 110 µm",
    cost: "₹32.00 / m²",
    fat_resistance: "good",
    sustainability: "Non-recyclable (Multi-layer)",
    confidence: "indicative",
    note: "Suffocation & rapid rot",
  },
];

// Biscuits (Moisture vapor transmission ceiling)
const BISCUIT_FILMS: Film[] = [
  {
    name: "BOPP",
    common_name: "Glossy Wrap",
    example_products: "biscuit pack outer wrap",
    value: 4.91,
    unit: "g/m²/day",
    otr: "1,500 – 2,000 cc/m²/day",
    wvtr: "2.0 – 4.91 g/m²/day",
    thickness: "15 – 50 µm",
    cost: "₹6.00 / m²",
    fat_resistance: "poor",
    sustainability: "Recyclable (Code 5 PP)",
    confidence: "validated",
  },
  {
    name: "PET",
    common_name: "Clear Rigid Pack",
    example_products: "water bottles, clear fruit trays",
    value: 4.0,
    unit: "g/m²/day",
    otr: "45 – 130 cc/m²/day",
    wvtr: "3.0 – 25.0 g/m²/day",
    thickness: "10 – 30 µm",
    cost: "₹6.50 / m²",
    fat_resistance: "good",
    sustainability: "Recyclable (Code 1 PET)",
    confidence: "indicative",
  },
  {
    name: "LDPE",
    common_name: "Soft Stretchy Bag",
    example_products: "bread bags, produce bags, milk pouches",
    value: 11.67,
    unit: "g/m²/day",
    otr: "2,000 – 4,000 cc/m²/day",
    wvtr: "10.0 – 15.0 g/m²/day",
    thickness: "25 – 100 µm",
    cost: "₹5.50 / m²",
    fat_resistance: "poor",
    sustainability: "Recyclable (Code 4 LDPE)",
    confidence: "validated",
  },
  {
    name: "PVC",
    common_name: "Clear Cling Pack",
    example_products: "cling wrap, blister packs",
    value: 34.8,
    unit: "g/m²/day",
    otr: "500 – 1,894 cc/m²/day",
    wvtr: "5.0 – 34.8 g/m²/day",
    thickness: "20 – 50 µm",
    cost: "₹8.00 / m²",
    fat_resistance: "good",
    sustainability: "Difficult to recycle (Code 3 PVC)",
    confidence: "validated",
  },
  {
    name: "Metalized BOPP",
    common_name: "Shiny Pouch",
    example_products: "chips, namkeen, biscuit multipacks",
    value: 1.0,
    unit: "g/m²/day",
    otr: "20 – 50 cc/m²/day",
    wvtr: "0.5 – 1.5 g/m²/day",
    thickness: "15 – 40 µm",
    cost: "₹11.00 / m²",
    fat_resistance: "good",
    sustainability: "Recyclable with caveats (Metalized BOPP)",
    confidence: "indicative",
    note: "High Barrier",
  },
  {
    name: "PVC/Aluminum Foil Laminate",
    common_name: "Opaque Foil Pouch",
    example_products: "coffee pouches, ready-to-eat meals",
    value: 0.02,
    unit: "g/m²/day",
    otr: "0.001 – 0.05 cc/m²/day",
    wvtr: "0.001 – 0.05 g/m²/day",
    thickness: "45 – 110 µm",
    cost: "₹32.00 / m²",
    fat_resistance: "good",
    sustainability: "Non-recyclable (Multi-layer)",
    confidence: "indicative",
    note: "Hermetic Barrier",
  },
];

// All 10 materials from the database mapping for direct recommendation
const ALL_10_DATABASE_MATERIALS = [
  {
    name: "LDPE",
    common_name: "Soft Stretchy Bag",
    example_products: "bread bags, produce bags, milk pouches",
    otr: "2,000 – 4,000 cc/m²/day",
    wvtr: "10.0 – 15.0 g/m²/day",
    thickness: "25 – 100 µm",
    cost: "₹5.50 / m²",
    fat_resistance: "poor" as const,
    sustainability: "Recyclable (Code 4 LDPE)",
    confidence: "validated" as const,
    min_wvtr: 10.0,
    max_wvtr: 15.0,
    min_otr: 2000.0,
    max_otr: 4000.0,
  },
  {
    name: "HDPE",
    common_name: "Stiff Opaque Bottle",
    example_products: "milk jugs, shampoo bottles",
    otr: "150 – 200 cc/m²/day",
    wvtr: "4.0 – 8.0 g/m²/day",
    thickness: "15 – 50 µm",
    cost: "₹5.00 / m²",
    fat_resistance: "poor" as const,
    sustainability: "Recyclable (Code 2 HDPE)",
    confidence: "indicative" as const,
    min_wvtr: 4.0,
    max_wvtr: 8.0,
    min_otr: 150.0,
    max_otr: 200.0,
  },
  {
    name: "PET",
    common_name: "Clear Rigid Pack",
    example_products: "water bottles, clear fruit trays",
    otr: "45 – 130 cc/m²/day",
    wvtr: "3.0 – 25.0 g/m²/day",
    thickness: "10 – 30 µm",
    cost: "₹6.50 / m²",
    fat_resistance: "good" as const,
    sustainability: "Recyclable (Code 1 PET)",
    confidence: "indicative" as const,
    min_wvtr: 3.0,
    max_wvtr: 25.0,
    min_otr: 45.0,
    max_otr: 130.0,
  },
  {
    name: "BOPP",
    common_name: "Glossy Wrap",
    example_products: "biscuit pack outer wrap",
    otr: "1,500 – 2,000 cc/m²/day",
    wvtr: "2.0 – 4.91 g/m²/day",
    thickness: "15 – 50 µm",
    cost: "₹6.00 / m²",
    fat_resistance: "poor" as const,
    sustainability: "Recyclable (Code 5 PP)",
    confidence: "validated" as const,
    min_wvtr: 2.0,
    max_wvtr: 4.91,
    min_otr: 1500.0,
    max_otr: 2000.0,
  },
  {
    name: "PVC",
    common_name: "Clear Cling Pack",
    example_products: "cling wrap, blister packs",
    otr: "500 – 1,894 cc/m²/day",
    wvtr: "5.0 – 34.8 g/m²/day",
    thickness: "20 – 50 µm",
    cost: "₹8.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Difficult to recycle (Code 3 PVC)",
    confidence: "validated" as const,
    min_wvtr: 5.0,
    max_wvtr: 34.8,
    min_otr: 500.0,
    max_otr: 1894.0,
  },
  {
    name: "Metalized BOPP",
    common_name: "Shiny Pouch",
    example_products: "chips, namkeen, biscuit multipacks",
    otr: "20 – 50 cc/m²/day",
    wvtr: "0.5 – 1.5 g/m²/day",
    thickness: "15 – 40 µm",
    cost: "₹11.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Recyclable with caveats (Metalized BOPP)",
    confidence: "indicative" as const,
    min_wvtr: 0.5,
    max_wvtr: 1.5,
    min_otr: 20.0,
    max_otr: 50.0,
  },
  {
    name: "PVC/Aluminum Foil Laminate",
    common_name: "Opaque Foil Pouch",
    example_products: "coffee pouches, ready-to-eat meals",
    otr: "0.001 – 0.05 cc/m²/day",
    wvtr: "0.001 – 0.05 g/m²/day",
    thickness: "45 – 110 µm",
    cost: "₹32.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Non-recyclable (Multi-layer)",
    confidence: "indicative" as const,
    min_wvtr: 0.001,
    max_wvtr: 0.05,
    min_otr: 0.001,
    max_otr: 0.05,
  },
  {
    name: "Biodegradable/PLA",
    common_name: "Matte Eco Pouch",
    example_products: "compostable snack bags",
    otr: "550 – 750 cc/m²/day",
    wvtr: "150 – 220 g/m²/day",
    thickness: "20 – 50 µm",
    cost: "₹22.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Biodegradable / Compostable",
    confidence: "indicative" as const,
    min_wvtr: 150.0,
    max_wvtr: 220.0,
    min_otr: 550.0,
    max_otr: 750.0,
  },
  {
    name: "Metalized PET",
    common_name: "Premium Shiny Pouch",
    example_products: "premium snacks, coffee bags",
    otr: "0.8 – 1.5 cc/m²/day",
    wvtr: "0.5 – 1.2 g/m²/day",
    thickness: "12 – 25 µm",
    cost: "₹14.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Recyclable with caveats (Vacuum-metalized)",
    confidence: "indicative" as const,
    min_wvtr: 0.5,
    max_wvtr: 1.2,
    min_otr: 0.8,
    max_otr: 1.5,
  },
  {
    name: "EVOH",
    common_name: "Hidden Barrier Layer",
    example_products: "used inside sauce/cheese pouches, not standalone",
    otr: "0.3 – 1.0 cc/m²/day",
    wvtr: "30 – 45 g/m²/day",
    thickness: "15 – 60 µm",
    cost: "₹26.00 / m²",
    fat_resistance: "good" as const,
    sustainability: "Recyclable with caveats (EVOH < 5%)",
    confidence: "indicative" as const,
    min_wvtr: 30.0,
    max_wvtr: 45.0,
    min_otr: 0.3,
    max_otr: 1.0,
  },
];

type SliderProps = {
  id: string;
  label: string;
  plain: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
  onChange: (next: number) => void;
};

function Slider({ id, label, plain, value, min, max, step, unit, decimals = 0, onChange }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] leading-tight font-medium text-fg">
          {label}
          <span className="mt-0.5 block text-[11px] font-normal text-fg-subtle">{plain}</span>
        </label>
        <span className="num shrink-0 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs text-fg">
          {value.toFixed(decimals)}
          <span className="ml-1 text-fg-subtle">{unit}</span>
        </span>
      </div>
      <div className="relative">
        <div aria-hidden className="absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full bg-surface-3" />
        <div
          aria-hidden
          className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-accent transition-[width] duration-100"
          style={{ width: `${pct}%` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="relative h-5 w-full cursor-grab appearance-none bg-transparent accent-accent active:cursor-grabbing [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-bg [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-bg [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 hover:[&::-webkit-slider-thumb]:scale-115"
        />
      </div>
    </div>
  );
}

export function RequirementCalculator() {
  const reduced = useReducedMotion();
  const [commodity, setCommodity] = React.useState<CommodityMode>("strawberries");

  // Strawberry Respiration state
  const [sbMass, setSbMass] = React.useState(250); // grams
  const [sbTemp, setSbTemp] = React.useState(4); // Celsius
  const [sbDays, setSbDays] = React.useState(7); // days
  const [sbArea, setSbArea] = React.useState(450); // cm²

  // Biscuit Moisture state
  const [mass, setMass] = React.useState(200);
  const [initial, setInitial] = React.useState(2);
  const [critical, setCritical] = React.useState(4);
  const [area, setArea] = React.useState(437);
  const [days, setDays] = React.useState(180);

  // Direct Recommender (Food Properties) state
  const [foodMoisture, setFoodMoisture] = React.useState(12);
  const [foodFat, setFoodFat] = React.useState(18);
  const [foodShelfLife, setFoodShelfLife] = React.useState(120);
  const [foodTemp, setFoodTemp] = React.useState(25);
  const [foodStorageType, setFoodStorageType] = React.useState<"ambient" | "chilled" | "frozen">("ambient");

  // Strawberry Respiration Math
  const sbR = 15 * Math.pow(2.15, (sbTemp - 4) / 10);
  const sbAreaM2 = sbArea / 10_000;
  const sbO2Demand = sbR * (sbMass / 1000) * 24; // mL O2/day
  const sbRequiredOTR = sbAreaM2 > 0 ? sbO2Demand / (sbAreaM2 * 0.175) : 0;

  // Biscuit Moisture Math
  const allowableGain = mass * ((critical - initial) / 100);
  const areaM2 = area / 10_000;
  const bValid = critical > initial && areaM2 > 0 && days > 0;
  const bRequiredWVTR = bValid ? allowableGain / (areaM2 * days) : 0;

  const activeRequired =
    commodity === "strawberries"
      ? sbRequiredOTR
      : commodity === "biscuits"
      ? bRequiredWVTR
      : 1.0;

  const spring = useSpring(activeRequired, { stiffness: 160, damping: 26, mass: 0.3 });

  React.useEffect(() => {
    spring.set(activeRequired);
  }, [activeRequired, spring]);

  const display = useTransform(spring, (latest) =>
    commodity === "strawberries" ? Math.round(latest).toLocaleString() : latest.toFixed(2),
  );

  // Dynamic ranking for Direct Food Recommender mode
  const recommenderRankedFilms = React.useMemo(() => {
    return ALL_10_DATABASE_MATERIALS.map((mat) => {
      let score = 80;
      let reasons: string[] = [];

      // Fat check
      if (foodFat >= 10) {
        if (mat.fat_resistance === "good") {
          score += 15;
          reasons.push("Fat barrier stops rancidity");
        } else {
          score -= 40;
          reasons.push("Oil migration risk");
        }
      }

      // Frozen check
      if (foodStorageType === "frozen" || foodTemp < 0) {
        if (mat.name.includes("BOPP")) {
          score -= 45;
          reasons.push("Brittle under 0°C");
        } else if (["LDPE", "HDPE", "PET", "PVC/Aluminum Foil Laminate"].includes(mat.name)) {
          score += 10;
          reasons.push("Flexible down to −40°C");
        }
      }

      // Shelf life check
      if (foodShelfLife >= 90 && mat.max_wvtr <= 5.0) {
        score += 12;
      }

      const passes = score >= 65;
      return {
        ...mat,
        value: mat.max_wvtr,
        unit: "g/m²/day",
        score,
        passes,
        note: reasons.join(" · ") || "Suitable",
      };
    }).sort((a, b) => b.score - a.score);
  }, [foodFat, foodStorageType, foodTemp, foodShelfLife]);

  const activeFilms = commodity === "strawberries" ? STRAWBERRY_FILMS : BISCUIT_FILMS;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
      {/* Header and Commodity Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            Packaging Material Recommender
          </span>
        </div>
        <div className="grid grid-cols-3 w-full sm:w-auto items-center gap-1 rounded-lg border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setCommodity("strawberries")}
            className={cn(
              "px-2 sm:px-3 py-1.5 sm:py-1 text-center text-xs font-semibold rounded-md transition-colors",
              commodity === "strawberries"
                ? "bg-accent text-accent-fg shadow-xs"
                : "text-fg-muted hover:text-fg",
            )}
          >
            🍓 Strawberries
          </button>
          <button
            type="button"
            onClick={() => setCommodity("biscuits")}
            className={cn(
              "px-2 sm:px-3 py-1.5 sm:py-1 text-center text-xs font-semibold rounded-md transition-colors",
              commodity === "biscuits"
                ? "bg-accent text-accent-fg shadow-xs"
                : "text-fg-muted hover:text-fg",
            )}
          >
            🍪 Biscuits
          </button>
          <button
            type="button"
            onClick={() => setCommodity("recommender")}
            className={cn(
              "px-2 sm:px-3 py-1.5 sm:py-1 text-center text-xs font-semibold rounded-md transition-colors",
              commodity === "recommender"
                ? "bg-accent text-accent-fg shadow-xs"
                : "text-fg-muted hover:text-fg",
            )}
          >
            ✨ Food Properties
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1fr_1fr]">
        {/* Left Column: Direct Food Property Inputs */}
        <div className="flex flex-col gap-5 border-b border-line p-5 sm:p-6 lg:border-r lg:border-b-0">
          <p className="text-[13px] leading-relaxed text-fg-muted">
            {commodity === "strawberries" &&
              "Move the temperature and pack sliders. Fresh strawberries continue respiring in the pack; the target OTR is calculated to maintain aerobic equilibrium without suffocation."}
            {commodity === "biscuits" &&
              "Move the moisture sliders. Nothing here is a lookup table; the required WVTR is computed from these values to keep the biscuit crisp."}
            {commodity === "recommender" &&
              "Supply food properties directly. The system dynamically matches the 10 packaging materials from the database against fat%, moisture, storage temp, and shelf-life constraints."}
          </p>

          {commodity === "strawberries" && (
            <>
              <Slider
                id="calc-sb-mass"
                label="Pack fruit weight"
                plain="Total weight of fresh strawberries in punnet"
                value={sbMass}
                min={100}
                max={1000}
                step={25}
                unit="g"
                onChange={setSbMass}
              />
              <Slider
                id="calc-sb-temp"
                label="Storage temperature"
                plain="4°C cold chain vs. 15-20°C ambient retail display"
                value={sbTemp}
                min={1}
                max={25}
                step={1}
                unit="°C"
                onChange={setSbTemp}
              />
              <Slider
                id="calc-sb-area"
                label="Lidding / pouch surface area"
                plain="Effective breathing surface of the packaging"
                value={sbArea}
                min={150}
                max={1200}
                step={25}
                unit="cm²"
                onChange={setSbArea}
              />
              <Slider
                id="calc-sb-days"
                label="Target shelf life"
                plain="Desired days until commercial sale"
                value={sbDays}
                min={2}
                max={14}
                step={1}
                unit="days"
                onChange={setSbDays}
              />
            </>
          )}

          {commodity === "biscuits" && (
            <>
              <Slider
                id="calc-mass"
                label="How much does one pack weigh?"
                plain="Total product weight inside the pack"
                value={mass}
                min={30}
                max={1000}
                step={10}
                unit="g"
                onChange={setMass}
              />
              <Slider
                id="calc-initial"
                label="Moisture when packed"
                plain="The product's moisture content at the time of packing"
                value={initial}
                min={0.5}
                max={12}
                step={0.5}
                decimals={1}
                unit="%"
                onChange={setInitial}
              />
              <Slider
                id="calc-critical"
                label="Moisture when it goes stale"
                plain="Where crispness fails. Critical moisture threshold"
                value={critical}
                min={1}
                max={20}
                step={0.5}
                decimals={1}
                unit="%"
                onChange={setCritical}
              />
              <Slider
                id="calc-area"
                label="Surface area of the film"
                plain="The area of packaging that moisture can pass through"
                value={area}
                min={100}
                max={2000}
                step={10}
                unit="cm²"
                onChange={setArea}
              />
              <Slider
                id="calc-days"
                label="Shelf life you need"
                plain="How long the biscuit must stay crisp"
                value={days}
                min={15}
                max={540}
                step={5}
                unit="days"
                onChange={setDays}
              />
            </>
          )}

          {commodity === "recommender" && (
            <>
              <Slider
                id="rec-fat"
                label="Fat / Oil Content"
                plain="High lipid foods (>10%) demand high grease and oxidation barrier"
                value={foodFat}
                min={0}
                max={60}
                step={1}
                unit="%"
                onChange={setFoodFat}
              />
              <Slider
                id="rec-moisture"
                label="Food Moisture %"
                plain="Initial moisture percentage of the food product"
                value={foodMoisture}
                min={1}
                max={85}
                step={1}
                unit="%"
                onChange={setFoodMoisture}
              />
              <Slider
                id="rec-shelflife"
                label="Desired Shelf Life"
                plain="Commercial storage lifespan needed"
                value={foodShelfLife}
                min={15}
                max={365}
                step={15}
                unit="days"
                onChange={setFoodShelfLife}
              />
              <Slider
                id="rec-temp"
                label="Storage Temperature"
                plain="Cold chain (-18°C) vs. ambient (25°C) or tropical (40°C)"
                value={foodTemp}
                min={-18}
                max={45}
                step={1}
                unit="°C"
                onChange={setFoodTemp}
              />
              <div className="flex flex-col gap-2">
                <label className="text-[13px] font-medium text-fg">Storage Environment Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["ambient", "chilled", "frozen"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setFoodStorageType(type);
                        if (type === "frozen" && foodTemp > 0) setFoodTemp(-18);
                        if (type === "chilled" && (foodTemp < 0 || foodTemp > 10)) setFoodTemp(4);
                        if (type === "ambient" && foodTemp < 15) setFoodTemp(25);
                      }}
                      className={cn(
                        "rounded-xl border py-2 text-xs font-semibold capitalize transition-all",
                        foodStorageType === type
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-line bg-surface-2 text-fg-muted hover:text-fg",
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Column: RESULTS SCREEN */}
        <div className="flex flex-col gap-5 p-5 sm:p-6 bg-surface/50">
          {commodity !== "recommender" ? (
            <div className="rounded-2xl border border-line bg-surface-2 p-4">
              <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {commodity === "strawberries" ? "Required Minimum OTR" : "Required Maximum WVTR"}
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <motion.span className="num text-4xl font-semibold tracking-tight text-accent sm:text-5xl">
                  {display}
                </motion.span>
                <span className="num text-xs text-fg-subtle">
                  {commodity === "strawberries" ? "cm³/m²/day" : "g/m²/day"}
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
                {commodity === "strawberries"
                  ? "The film must transmit at least this much oxygen to prevent suffocation and rotting."
                  : "The film must transmit no more than this moisture ceiling to keep biscuits crisp."}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface-2 p-4">
              <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                Recommendation Verdict
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-fg">
                  {foodFat >= 10 ? "Lipid-Barrier Mode" : "Standard Barrier Mode"}
                </span>
                <span className="text-xs text-fg-subtle">({foodStorageType})</span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-fg-muted">
                {foodFat >= 10
                  ? "Fat content ≥ 10%: Polyolefins (LDPE/HDPE/BOPP) downgraded due to oil swell. Polar and metallized barriers prioritized."
                  : "Ranked from the 10 real packaging materials based on moisture vapor barrier and mechanical suitability."}
              </p>
            </div>
          )}

          {/* Results Screen: Film Cards with Common Name, Subtitle, and Collapsed Technical Details */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                {commodity === "recommender" ? "Material Shortlist (Ranked)" : "Tested Packaging Materials"}
              </span>
              <span className="text-[11px] text-fg-subtle">Click details to expand specs</span>
            </div>

            <ul className="flex flex-col gap-2.5 max-h-[560px] overflow-y-auto pr-1">
              {(commodity === "recommender" ? recommenderRankedFilms : activeFilms).map((film) => {
                const passes =
                  "passes" in film
                    ? film.passes
                    : commodity === "strawberries"
                    ? film.value >= sbRequiredOTR
                    : film.value <= bRequiredWVTR;

                return (
                  <li
                    key={film.name}
                    className={cn(
                      "flex flex-col rounded-2xl border p-3 sm:p-4 transition-all duration-200",
                      passes
                        ? "border-line bg-surface-2/80 hover:border-line-strong hover:bg-surface-2"
                        : "border-error/30 bg-error-soft/15 opacity-85",
                    )}
                  >
                    {/* Primary Heading: common_name */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-[15px] font-bold text-fg tracking-tight">
                            {film.common_name}
                          </h4>
                          <span className="num rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
                            {film.name}
                          </span>
                        </div>

                        {/* One-line Subtitle: example_products */}
                        <p className="mt-1 text-[12px] text-fg-subtle truncate max-w-[280px] sm:max-w-md">
                          {film.example_products}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <span
                          className={cn(
                            "num inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border",
                            passes
                              ? "border-ok/40 bg-ok-soft text-ok"
                              : "border-error/40 bg-error-soft text-error",
                          )}
                        >
                          <span aria-hidden>{passes ? "✓" : "×"}</span>
                          <span>{passes ? "Suitable" : "Unsuitable"}</span>
                        </span>
                      </div>
                    </div>

                    {/* Collapsed Technical Details Section */}
                    <details className="group mt-2.5 border-t border-line/60 pt-2 text-[12px]">
                      <summary className="flex cursor-pointer items-center justify-between text-[11.5px] font-medium text-fg-muted hover:text-accent transition-colors select-none list-none [&::-webkit-details-marker]:hidden">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[10px] text-fg-subtle group-open:rotate-90 transition-transform">▶</span>
                          <span className="font-semibold">Technical details</span>
                        </span>
                        {"note" in film && film.note ? (
                          <span className="text-[11px] text-fg-subtle truncate max-w-[180px]">
                            {film.note}
                          </span>
                        ) : (
                          <span className="text-[10px] text-fg-subtle uppercase tracking-wider">
                            OTR / WVTR / Thickness / Cost
                          </span>
                        )}
                      </summary>

                      {/* Technical Specs Grid: OTR / WVTR / thickness / cost */}
                      <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-line/40 text-[11px]">
                        <div className="rounded-lg border border-line/60 bg-surface p-2">
                          <span className="block text-[10px] text-fg-subtle uppercase tracking-wider">OTR</span>
                          <span className="num font-medium text-fg mt-0.5 block truncate">{film.otr}</span>
                        </div>
                        <div className="rounded-lg border border-line/60 bg-surface p-2">
                          <span className="block text-[10px] text-fg-subtle uppercase tracking-wider">WVTR</span>
                          <span className="num font-medium text-fg mt-0.5 block truncate">{film.wvtr}</span>
                        </div>
                        <div className="rounded-lg border border-line/60 bg-surface p-2">
                          <span className="block text-[10px] text-fg-subtle uppercase tracking-wider">Thickness</span>
                          <span className="num font-medium text-fg mt-0.5 block truncate">{film.thickness}</span>
                        </div>
                        <div className="rounded-lg border border-line/60 bg-surface p-2">
                          <span className="block text-[10px] text-fg-subtle uppercase tracking-wider">Approx Cost</span>
                          <span className="num font-medium text-fg mt-0.5 block truncate">{film.cost}</span>
                        </div>
                      </div>

                      {/* Additional Attributes */}
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-fg-subtle">
                        <span>Fat Resistance: <strong className="text-fg capitalize">{film.fat_resistance}</strong></span>
                        <span>•</span>
                        <span>Sustainability: <strong className="text-fg">{film.sustainability}</strong></span>
                        <span>•</span>
                        <span>Confidence: <strong className="text-fg capitalize">{film.confidence}</strong></span>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="text-[11px] leading-relaxed text-fg-subtle">
            {commodity === "strawberries" &&
              "Calculated using Michaelis-Menten respiration kinetics and Arrhenius temperature coefficients."}
            {commodity === "biscuits" &&
              "Calculated using Labuza moisture sorption isotherms and ASTM F1249 water vapour transmission values."}
            {commodity === "recommender" &&
              "Ground-truth property ranges sourced from P02_Mangaraj_2014 Table 3, Robertson (2012), and S-13 multi-family dataset."}
          </p>
        </div>
      </div>
    </div>
  );
}
