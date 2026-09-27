"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { WizardStepper, type WizardStep } from "@/components/ui/wizard-stepper";
import {
  Check,
  Droplets,
  Gauge,
  Layers,
  Sprout,
  Thermometer,
} from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   Standalone review page for the WizardStepper — /dashboard/stepper-demo

   Three things to evaluate here:
   1. The four categorical steps of the recommendation flow, one per API
      contract group: Commodity → Storage → Package → Preferences.
   2. All three indicator states (inactive / active / complete) reachable by
      stepping through the wizard or by clicking a completed step.
   3. The dark theme. This page forces the theme dark so the prototype can be
      reviewed against the dashboard's palette regardless of stored preference;
      it restores the stored theme on unmount.
--------------------------------------------------------------------------- */

const STEPS: WizardStep[] = [
  { id: "commodity", label: "Commodity", icon: Sprout },
  { id: "storage", label: "Storage", icon: Thermometer },
  { id: "package", label: "Package", icon: Layers },
  { id: "preferences", label: "Preferences", icon: Gauge },
];

const STEP_COPY: Record<string, string> = {
  commodity: "What are you packing? Pick the commodity; the system pulls its known properties and tells you what is missing.",
  storage: "How long, and where? Shelf life, storage temperature, humidity and transport conditions.",
  package: "The pack itself. Fill weight, permeable area and free volume — the geometry the barriers act through.",
  preferences: "What matters most to you? Prioritise barrier, allow perforation, set a sustainability floor.",
};

export default function StepperDemoPage() {
  const [current, setCurrent] = React.useState(0);
  const reduced = useReducedMotion();

  // Force dark for the review; restore the stored theme on unmount.
  React.useEffect(() => {
    const stored = localStorage.getItem("sih26236-theme");
    const wasDark = document.documentElement.classList.contains("dark");
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    return () => {
      const backToDark = wasDark || stored === "dark";
      document.documentElement.classList.toggle("dark", backToDark);
      document.documentElement.style.colorScheme = backToDark ? "dark" : "light";
    };
  }, []);

  const atEnd = current === STEPS.length - 1;
  const step = STEPS[current];

  return (
    <div className="flex min-h-screen flex-col bg-field text-fg">
      <header className="border-b border-line px-5 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
              Component review · /dashboard/stepper-demo
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">
              WizardStepper — all states
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCurrent(0)}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 sm:px-8">
        {/* The component under review. */}
        <div className="rounded-card border border-line bg-bg-subtle p-5 sm:p-7">
          <WizardStepper steps={STEPS} current={current} onStepClick={setCurrent} />

          {/* Slide + fade step panel — the technique the dashboard will use. */}
          <div className="relative mt-6 overflow-hidden">
            <motion.div
              key={step.id}
              initial={reduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
                Step {current + 1} · {step.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {STEP_COPY[step.id]}
              </p>
            </motion.div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              disabled={current === 0}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-45"
            >
              Back
            </button>
            <span className="text-[11px] font-medium text-fg-subtle">
              completed steps are clickable
            </span>
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.min(STEPS.length - 1, c + 1))}
              disabled={atEnd}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-deep disabled:pointer-events-none disabled:opacity-45"
            >
              Continue
              <Check size={14} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Static state gallery for side-by-side comparison. */}
        <section className="rounded-card border border-line bg-bg-subtle p-5 sm:p-7">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            State gallery
          </h2>
          <div className="mt-4 grid grid-cols-3 gap-4">
            {(
              [
                ["Inactive", "size-8 scale-85 border-line-strong bg-transparent text-fg-subtle", false],
                ["Active", "size-10 scale-100 border-transparent bg-accent text-accent-fg", false],
                ["Complete", "size-9 scale-100 border-ok/40 bg-ok-soft text-ok", true],
              ] as const
            ).map(([label, cls, done]) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-4"
              >
                <span className={cn("grid place-items-center rounded-full border-2", cls)}>
                  {done ? <Check strokeWidth={2.2} /> : <Droplets />}
                </span>
                <span className="text-xs font-medium text-fg-muted">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
            Circles ease over 300ms (ease-enter); the check flips in with the
            overshoot curve; connectors fill with ok-green as steps complete —
            the only progress signal, by review. The global reduced-motion guard
            flattens all of it for users who ask for calm.
          </p>
        </section>
      </main>
    </div>
  );
}
