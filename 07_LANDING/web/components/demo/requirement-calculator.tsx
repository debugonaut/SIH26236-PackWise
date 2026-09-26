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

type Film = {
  name: string;
  wvtr: number;
  /** Present only where the source gives a commercial range instead of a measurement. */
  vendor?: string;
};

const FILMS: Film[] = [
  { name: "PVC", wvtr: 34.8 },
  { name: "LDPE", wvtr: 11.67 },
  { name: "BOPP", wvtr: 4.91 },
  { name: "PET", wvtr: 4.0, vendor: "3–5" },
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
  const [mass, setMass] = React.useState(200);
  const [initial, setInitial] = React.useState(2);
  const [critical, setCritical] = React.useState(4);
  const [area, setArea] = React.useState(437);
  const [days, setDays] = React.useState(180);

  const allowableGain = mass * ((critical - initial) / 100);
  const areaM2 = area / 10_000;
  const valid = critical > initial && areaM2 > 0 && days > 0;
  const required = valid ? allowableGain / (areaM2 * days) : 0;

  const spring = useSpring(required, { stiffness: 160, damping: 26, mass: 0.3 });
  React.useEffect(() => {
    spring.set(required);
  }, [required, spring]);
  const display = useTransform(spring, (latest) => latest.toFixed(2));

  const passing = FILMS.filter((film) => film.wvtr <= required);
  const failing = FILMS.filter((film) => film.wvtr > required);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            Requirement calculator
          </span>
        </div>
        <Badge tone="neutral" icon={<Info size={12} />}>
          Moisture example
        </Badge>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Inputs */}
        <div className="flex flex-col gap-5 border-b border-line p-5 sm:p-6 lg:border-r lg:border-b-0">
          <p className="text-[13px] leading-relaxed text-fg-muted">
            Move the sliders. Nothing here is a lookup table; the number on the right is computed
            from these five values, the same way the documentation does it.
          </p>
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
            plain="Where quality fails. This is the value most producers do not have"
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
            plain="The area of packaging that the moisture can pass through"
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
            plain="How long the product must stay good"
            value={days}
            min={15}
            max={540}
            step={5}
            unit="days"
            onChange={setDays}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="rounded-2xl border border-line bg-surface-2 p-4">
            <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
              Required WVTR
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <motion.span className="num text-4xl font-semibold tracking-tight text-accent sm:text-5xl">
                {display}
              </motion.span>
              <span className="num text-xs text-fg-subtle">g/m²/day</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
              The film must let through no more than this. Anything above it fails for this product,
              however good the film is for something else.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3 text-[11px]">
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
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
              Ordinary films against this requirement
            </span>
            <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {[...failing, ...passing].map((film) => {
                const passes = film.wvtr <= required;
                const ratio = required > 0 ? film.wvtr / required : 0;
                return (
                  <li
                    key={film.name}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-300",
                      !passes && "bg-error-soft/40",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={cn(
                          "num grid size-5 place-items-center rounded-full border text-[10px]",
                          passes
                            ? "border-ok/40 bg-ok-soft text-ok"
                            : "border-error/40 bg-error-soft text-error",
                        )}
                      >
                        {passes ? "✓" : "×"}
                      </span>
                      <span className="num text-[13px] font-medium text-fg">{film.name}</span>
                      {film.vendor ? (
                        <span className="num text-[10px] text-fg-subtle">vendor {film.vendor}</span>
                      ) : null}
                    </span>
                    <span className="num text-right text-[11px] text-fg-muted">
                      {film.wvtr.toFixed(2)}
                      {ratio > 1.05 && required > 0 ? (
                        <span className="ml-1.5 text-error">{ratio.toFixed(0)}× over</span>
                      ) : (
                        <span className="ml-1.5 text-ok">meets it</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            {!valid ? (
              <p className="text-[11px] text-refuse">
                The moisture at which it goes stale must be above the moisture when packed, or there
                is no allowance to work with.
              </p>
            ) : null}
          </div>

          <p className="text-[11px] leading-relaxed text-fg-subtle">
            Film values are published measurements at 38 °C and 90 % relative humidity. They are not
            measurements of your film. Defaults are the documented worked example.
          </p>
        </div>
      </div>
    </div>
  );
}
