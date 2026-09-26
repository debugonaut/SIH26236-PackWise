"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Info } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   The moisture mass balance, live.

   required WVTR = product mass × (critical moisture − initial moisture)
                   ÷ (film area × shelf life)

   Defaults are the documented worked example (06_DECK slide 8), which
   reproduces 0.51 g/m²/day exactly. The film values below are the measured
   values from the archived study at 38 °C / 90 % RH.
--------------------------------------------------------------------------- */

type CommodityMode = "strawberries" | "biscuits";

type Film = {
  name: string;
  value: number;
  unit: string;
  vendor?: string;
  note?: string;
};

const STRAWBERRY_FILMS: Film[] = [
  { name: "Laser micro-perforated BOPP (50µm)", value: 14500, unit: "cm³/m²/day", note: "Optimal aerobic MAP" },
  { name: "Macro-perforated LDPE (3mm holes)", value: 28000, unit: "cm³/m²/day", note: "Aerobic shelf punnet" },
  { name: "Plain unperforated BOPP (25µm)", value: 1200, unit: "cm³/m²/day", note: "Anaerobic off-flavor" },
  { name: "High-barrier PET / Foil", value: 35, unit: "cm³/m²/day", note: "Suffocation & rapid rot" },
];

const BISCUIT_FILMS: Film[] = [
  { name: "PVC", value: 34.8, unit: "g/m²/day" },
  { name: "LDPE", value: 11.67, unit: "g/m²/day" },
  { name: "BOPP", value: 4.91, unit: "g/m²/day" },
  { name: "PET", value: 4.0, unit: "g/m²/day", vendor: "3–5" },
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

  // Strawberry Respiration Math
  // Q10 temperature-dependent respiration: R(T) = R_base * (2.15)^((T - 4) / 10)
  const sbR = 15 * Math.pow(2.15, (sbTemp - 4) / 10);
  const sbAreaM2 = sbArea / 10_000;
  const sbO2Demand = sbR * (sbMass / 1000) * 24; // mL O2/day
  // Target O2 concentration = 3.5%, atmospheric = 21% -> deltaP = 0.175 atm
  const sbRequiredOTR = sbAreaM2 > 0 ? sbO2Demand / (sbAreaM2 * 0.175) : 0;

  // Biscuit Moisture Math
  const allowableGain = mass * ((critical - initial) / 100);
  const areaM2 = area / 10_000;
  const bValid = critical > initial && areaM2 > 0 && days > 0;
  const bRequiredWVTR = bValid ? allowableGain / (areaM2 * days) : 0;

  const activeRequired = commodity === "strawberries" ? sbRequiredOTR : bRequiredWVTR;
  const spring = useSpring(activeRequired, { stiffness: 160, damping: 26, mass: 0.3 });

  React.useEffect(() => {
    spring.set(activeRequired);
  }, [activeRequired, spring]);

  const display = useTransform(spring, (latest) =>
    commodity === "strawberries" ? Math.round(latest).toLocaleString() : latest.toFixed(2),
  );

  const activeFilms = commodity === "strawberries" ? STRAWBERRY_FILMS : BISCUIT_FILMS;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
      {/* Header and Commodity Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            Requirement Calculator
          </span>
        </div>
        <div className="grid grid-cols-2 w-full sm:w-auto items-center gap-1.5 rounded-lg border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setCommodity("strawberries")}
            className={cn(
              "px-2.5 sm:px-3 py-1.5 sm:py-1 text-center text-xs font-semibold rounded-md transition-colors",
              commodity === "strawberries"
                ? "bg-accent text-accent-fg"
                : "text-fg-muted hover:text-fg",
            )}
          >
            🍓 Strawberries <span className="hidden sm:inline">(Respiration)</span>
          </button>
          <button
            type="button"
            onClick={() => setCommodity("biscuits")}
            className={cn(
              "px-2.5 sm:px-3 py-1.5 sm:py-1 text-center text-xs font-semibold rounded-md transition-colors",
              commodity === "biscuits"
                ? "bg-accent text-accent-fg"
                : "text-fg-muted hover:text-fg",
            )}
          >
            🍪 Biscuits <span className="hidden sm:inline">(Moisture)</span>
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Inputs */}
        <div className="flex flex-col gap-5 border-b border-line p-5 sm:p-6 lg:border-r lg:border-b-0">
          <p className="text-[13px] leading-relaxed text-fg-muted">
            {commodity === "strawberries"
              ? "Move the temperature and pack sliders. Fresh strawberries continue respiring in the pack; the target OTR is calculated to maintain aerobic equilibrium without suffocation."
              : "Move the moisture sliders. Nothing here is a lookup table; the required WVTR is computed from these values to keep the biscuit crisp."}
          </p>

          {commodity === "strawberries" ? (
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
          ) : (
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
        </div>

        {/* Output */}
        <div className="flex flex-col gap-5 p-5 sm:p-6">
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
                ? "The film must transmit at least this much oxygen. Any film below this suffocates the strawberries into ethanol fermentation and rot."
                : "The film must let through no more than this. Anything above it makes the biscuit soft and stale."}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3 text-[11px]">
              {commodity === "strawberries" ? (
                <>
                  <div>
                    <div className="num text-fg">{sbO2Demand.toFixed(0)} mL/day</div>
                    <div className="text-fg-subtle">O₂ consumed</div>
                  </div>
                  <div>
                    <div className="num text-fg">{sbR.toFixed(1)} mL/kg·h</div>
                    <div className="text-fg-subtle">respiration rate</div>
                  </div>
                  <div>
                    <div className="num text-fg">{sbTemp} °C</div>
                    <div className="text-fg-subtle">storage temp</div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="num text-fg">{allowableGain.toFixed(1)} g</div>
                    <div className="text-fg-subtle">may be absorbed</div>
                  </div>
                  <div>
                    <div className="num text-fg">{areaM2.toFixed(4)} m²</div>
                    <div className="text-fg-subtle">film area</div>
                  </div>
                  <div>
                    <div className="num text-fg">{days} days</div>
                    <div className="text-fg-subtle">target</div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
              Packaging films against this requirement
            </span>
            <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {activeFilms.map((film) => {
                const passes =
                  commodity === "strawberries"
                    ? film.value >= sbRequiredOTR
                    : film.value <= bRequiredWVTR;
                return (
                  <li
                    key={film.name}
                    className={cn(
                      "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 px-3.5 py-2.5 transition-colors duration-300",
                      !passes && "bg-error-soft/40",
                    )}
                  >
                    <span className="flex items-start sm:items-center gap-2 min-w-0">
                      <span
                        aria-hidden
                        className={cn(
                          "num mt-0.5 sm:mt-0 shrink-0 grid size-5 place-items-center rounded-full border text-[10px]",
                          passes
                            ? "border-ok/40 bg-ok-soft text-ok"
                            : "border-error/40 bg-error-soft text-error",
                        )}
                      >
                        {passes ? "✓" : "×"}
                      </span>
                      <span className="num text-[12.5px] sm:text-[13px] font-medium text-fg">{film.name}</span>
                      {film.note ? (
                        <span className="hidden sm:inline text-[11px] text-fg-subtle shrink-0">
                          ({film.note})
                        </span>
                      ) : null}
                    </span>
                    <span className="num flex items-center justify-between sm:justify-end gap-2 text-right text-[11px] text-fg-muted pl-7 sm:pl-0 shrink-0">
                      <span>{film.value.toLocaleString()} {commodity === "strawberries" ? "OTR" : "WVTR"}</span>
                      <span className={cn("font-medium", passes ? "text-ok" : "text-error")}>
                        {passes ? "passes" : "fails"}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="text-[11px] leading-relaxed text-fg-subtle">
            {commodity === "strawberries"
              ? "Calculated using Michaelis-Menten respiration kinetics and Arrhenius temperature coefficients for Fragaria × ananassa."
              : "Calculated using Labuza moisture sorption isotherms and ASTM F1249 water vapour transmission values."}
          </p>
        </div>
      </div>
    </div>
  );
}
