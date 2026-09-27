"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, type IconProps } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   WizardStepper — horizontal categorical stepper for the recommendation flow.

   Technique recreated from shadcn.io's "Animated Transitions Stepper" block
   (state-driven inline transforms over eased CSS transitions — no JS animation
   for the indicators) with the house token + motion contract applied:

     inactive  32px, scale .85, hairline ring, quiet icon      — not yet asked
     active    40px, scale 1,  filled accent, inverted icon    — the action colour
     complete  36px, scale 1,  ok-soft badge + ok check        — a computed answer

   Connectors fill with --ok (a completed requirement) as steps complete — that
   is the only progress signal; a second header bar was reviewed and dropped as
   redundant. All transitions are pure CSS; the global reduced-motion guard in
   globals.css flattens them automatically.

   Typography: one family throughout (the sans). Role is carried by weight and
   case only — semibold uppercase for eyebrows, medium for metadata — per design
   review; the monospaced `num` utility is deliberately not used here.
--------------------------------------------------------------------------- */

export type WizardStep = {
  id: string;
  label: string;
  icon: React.ComponentType<IconProps>;
};

type Status = "inactive" | "active" | "complete";

const CIRCLE: Record<Status, string> = {
  inactive: "size-8 scale-85 border-line-strong bg-transparent text-fg-subtle",
  active: "size-10 scale-100 border-transparent bg-accent text-accent-fg",
  complete: "size-9 scale-100 border-ok/40 bg-ok-soft text-ok",
};

const LABEL: Record<Status, string> = {
  inactive: "text-fg-subtle opacity-70",
  active: "text-fg",
  complete: "text-fg-muted",
};

function Connector({ filled }: { filled: boolean }) {
  // The top margin puts the hairline on the centre line of the circles beside
  // it, which run 36–40px tall, instead of floating above them at the row top.
  return (
    <div
      aria-hidden
      className="mx-2 mt-[18px] h-0.5 flex-1 overflow-hidden rounded-full bg-surface-3"
    >
      <div
        className={cn(
          "h-full rounded-full bg-ok transition-[width] duration-500 ease-fluid",
          filled ? "w-full" : "w-0",
        )}
      />
    </div>
  );
}

export function WizardStepper({
  steps,
  current,
  onStepClick,
  className,
  ariaLabel = "Recommendation steps",
}: {
  steps: WizardStep[];
  /** Zero-based index of the active step. */
  current: number;
  /** Called with the index of a completed or active step that was clicked. */
  onStepClick?: (index: number) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const count = steps.length;

  return (
    <nav aria-label={ariaLabel} className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
          Recommendation inputs
        </span>
        <span className="text-xs font-medium tabular-nums text-fg-muted">
          Step {Math.min(current + 1, count)} of {count}
        </span>
      </div>

      <ol className="flex items-start justify-between">
        {steps.map((step, i) => {
          const status: Status =
            i < current ? "complete" : i === current ? "active" : "inactive";
          const Icon = step.icon;
          const blocked = i > current;

          return (
            <li
              key={step.id}
              className={cn("flex flex-1 items-start", i === count - 1 && "flex-none")}
            >
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStepClick?.(i)}
                  disabled={blocked}
                  aria-current={status === "active" ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${step.label}`}
                  className={cn(
                    "group relative flex flex-col items-center gap-2 rounded-2xl focus-visible:outline-none",
                    blocked && "cursor-default",
                  )}
                >
                  <span
                    className={cn(
                      "grid place-items-center rounded-full border-2 transition-all duration-300 ease-enter",
                      CIRCLE[status],
                    )}
                  >
                    <span className="grid">
                      <Icon
                        className={cn(
                          "col-start-1 row-start-1 transition-all duration-300 ease-enter",
                          status === "complete"
                            ? "scale-50 opacity-0"
                            : "scale-100 opacity-100",
                        )}
                      />
                      <Check
                        strokeWidth={2.2}
                        className={cn(
                          "col-start-1 row-start-1 transition-all duration-300 ease-overshoot",
                          status === "complete"
                            ? "scale-100 opacity-100"
                            : "scale-50 opacity-0",
                        )}
                      />
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-center text-xs font-medium transition-colors duration-300",
                      LABEL[status],
                    )}
                  >
                    {step.label}
                  </span>
                </button>
              </div>
              {i < count - 1 && <Connector filled={i < current} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
