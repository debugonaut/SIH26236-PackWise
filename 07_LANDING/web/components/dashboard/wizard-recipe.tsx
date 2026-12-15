"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CircleCheck, type IconProps } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   Wizard recipe — the shared card anatomy for the recommendation wizard.

   The competitor workspace looks the way it does because one recipe repeats
   across every card: an uppercase tracked eyebrow → a display-size number or
   title → a muted one-line caveat → a progress element or chip row. These
   primitives apply that recipe to the wizard, in PackWise's own tokens and
   identity (accent red, ok green, the `num` utility for figures) — the recipe
   is borrowed, the palette is not.

   Motion contract (.agents/skills/micro-interaction): everything here is
   static structure. The two transitions that exist — the scale bar's width
   and the SelectCard check's overshoot — are ≤300ms transform/width only, and
   the global reduced-motion guard in globals.css flattens them both.
--------------------------------------------------------------------------- */

/** The 10.5px tracked uppercase eyebrow the whole recipe hangs from. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("tag font-semibold tracking-[0.16em] text-fg-subtle", className)}>
      {children}
    </span>
  );
}

/** The 12px-radius tag chip — metadata, never a label that carries meaning alone. */
export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-md border border-line bg-surface px-2 py-0.5 text-[10.5px] font-medium text-fg-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------------
   StepCard — one step, one card.

   Eyebrow + watermark numeral + display title + muted caveat + a thin progress
   track that fills as the step's required inputs validate (progress 0–1,
   computed by the wizard — honest feedback, not decoration). The card is
   deliberately NOT overflow-hidden: the commodity dropdown opens inside it,
   and a panel that pans is a panel that cuts.
--------------------------------------------------------------------------- */

export function StepCard({
  stepNumber,
  label,
  title,
  hint,
  progress,
  children,
}: {
  /** One-based step number, also the watermark numeral. */
  stepNumber: number;
  /** The localized step label (already uppercased by the eyebrow style). */
  label: string;
  title: string;
  hint: string;
  /** 0–1; how much of this step's required input is satisfied. */
  progress: number;
  children: React.ReactNode;
}) {
  const width = `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`;
  return (
    <section className="relative rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <span
        aria-hidden
        className="num pointer-events-none absolute top-4 right-5 text-[56px] leading-none font-bold text-fg/[0.05] select-none"
      >
        {String(stepNumber).padStart(2, "0")}
      </span>

      <Eyebrow>Step {stepNumber} · {label}</Eyebrow>
      <h3 className="mt-2 max-w-[30ch] text-[26px] font-bold tracking-tight text-fg sm:text-[30px]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[62ch] text-[13px] leading-relaxed text-fg-muted">{hint}</p>

      <div className="mt-4 h-[3px] w-full max-w-xs overflow-hidden rounded-full bg-surface-3">
        <div
          className="h-full rounded-full bg-ok transition-[width] duration-300 ease-fluid"
          style={{ width }}
        />
      </div>

      <div className="relative z-10 mt-6 flex flex-col gap-5">{children}</div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   StatInput — a number, displayed the way the competitor displays numbers.

   The value IS the design: monospaced display type inside a quiet card, the
   label as an eyebrow, the unit as a suffix, and — where a 0–100 scale exists
   — a thin bar that fills in ok-green when the value is valid. The input
   stays a real input: the big type is the editable surface.
--------------------------------------------------------------------------- */

export function StatInput({
  id,
  label,
  unit,
  value,
  onChange,
  min,
  max,
  placeholder,
  hint,
  icon: Icon,
  /** Draw the 0–scaleMax validity bar (e.g. percentages). */
  scaleMax,
  /** Larger display type for the one hero number of a step. */
  big = false,
  /** Drop the card chrome — for a StatInput inside a tinted card. */
  bare = false,
  className,
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (next: string) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  hint?: string;
  icon?: React.ComponentType<IconProps>;
  scaleMax?: number;
  big?: boolean;
  bare?: boolean;
  className?: string;
}) {
  const parsed = value.trim() === "" ? null : Number(value);
  const valid =
    parsed != null &&
    Number.isFinite(parsed) &&
    (min == null || parsed >= min) &&
    (max == null || parsed <= max);
  const barPct =
    parsed != null && Number.isFinite(parsed) && scaleMax
      ? Math.max(0, Math.min(100, (parsed / scaleMax) * 100))
      : 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        !bare &&
          "rounded-2xl border border-line bg-surface-2/70 p-4 transition-colors focus-within:border-accent/50",
        className,
      )}
    >
      <span className="flex items-center gap-1.5">
        {Icon && <Icon size={13} className="shrink-0 text-fg-subtle" />}
        <label htmlFor={id} className="tag font-semibold tracking-[0.14em] text-fg-subtle">
          {label}
        </label>
      </span>
      <div className="flex items-baseline gap-1.5">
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
          className={cn(
            "num w-full min-w-0 bg-transparent font-semibold text-fg placeholder:text-fg-subtle/40 focus:outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            big ? "text-[34px] leading-[1.05]" : "text-[26px] leading-tight",
          )}
        />
        <span className="shrink-0 text-xs font-medium text-fg-subtle">{unit}</span>
      </div>
      {scaleMax != null && (
        <div aria-hidden className="h-[3px] w-full overflow-hidden rounded-full bg-surface-3">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-200 ease-fluid",
              valid ? "bg-ok" : "bg-line-strong",
            )}
            style={{ width: `${barPct}%` }}
          />
        </div>
      )}
      {hint && <p className="text-[10.5px] leading-snug text-fg-subtle">{hint}</p>}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   SelectCard — a choice rendered as a card, not a pill.

   Used for the storage regimes and the priorities. Selected = ok-tinted ring
   and soft fill; the check flips in with the same overshoot curve the stepper
   uses. role="radio" — the parent supplies the radiogroup.
--------------------------------------------------------------------------- */

export function SelectCard({
  selected,
  onClick,
  icon: Icon,
  title,
  note,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ComponentType<IconProps>;
  title: string;
  note: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group flex flex-col gap-2 rounded-2xl border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35",
        selected
          ? "border-ok/50 bg-ok-soft"
          : "border-line bg-surface-2/60 hover:border-line-strong hover:bg-surface-2",
        className,
      )}
    >
      <span className="flex items-center justify-between">
        <Icon size={15} className={cn("transition-colors duration-150", selected ? "text-ok" : "text-fg-subtle")} />
        <span
          aria-hidden
          className={cn(
            "grid transition-all duration-300 ease-overshoot",
            selected ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
        >
          <CircleCheck size={16} strokeWidth={2} className="text-ok" />
        </span>
      </span>
      <span className="text-[16px] font-semibold tracking-tight text-fg">{title}</span>
      <span className="text-[11.5px] leading-snug text-fg-muted">{note}</span>
    </button>
  );
}

/* ---------------------------------------------------------------------------
   SummaryRail — the live right rail.

   The structural difference between a form and a workspace: what has been
   entered so far, as eyebrow → number rows, updating as the user types. A
   sticky rail on wide screens, a quiet card under the form on narrow ones.
--------------------------------------------------------------------------- */

export type RailEntry = { label: string; value: string | null };

export function SummaryRail({
  eyebrow,
  empty,
  savedNote,
  entries,
  className,
}: {
  eyebrow: string;
  empty: string;
  savedNote: string;
  entries: RailEntry[];
  className?: string;
}) {
  const filled = entries.some((entry) => entry.value != null);
  return (
    <aside
      aria-label={eyebrow}
      className={cn("rounded-2xl border border-line bg-surface p-4", className)}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      {!filled ? (
        <p className="mt-3 text-[12px] leading-relaxed text-fg-subtle">{empty}</p>
      ) : (
        <dl className="mt-2 flex flex-col divide-y divide-line/60">
          {entries.map((entry) =>
            entry.value == null ? null : (
              <div key={entry.label} className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[11px] font-medium text-fg-subtle">{entry.label}</dt>
                <dd
                  className="num max-w-[58%] truncate text-right text-[14px] font-semibold text-fg"
                  title={entry.value}
                >
                  {entry.value}
                </dd>
              </div>
            ),
          )}
        </dl>
      )}
      <p className="mt-2 border-t border-line/60 pt-2.5 text-[10.5px] leading-relaxed text-fg-subtle">
        {savedNote}
      </p>
    </aside>
  );
}
