"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { materialImageSrc } from "@/lib/image-source";
import { Thumb } from "@/components/dashboard/thumb";
import { MaterialStack } from "@/components/dashboard/material-stack";
import { ScoreRing } from "@/components/dashboard/score-ring";
import type { MaterialItem } from "@/lib/api";

/* ---------------------------------------------------------------------------
   Podium — the top three ranked materials as a three-step awards podium.

   Presentation only: the parent owns the recommendation data, the current
   preview selection and the preview stage. This component does not re-rank or
   filter anything. The list stays in rank order in the DOM (1, 2, 3); grid
   placement puts the first place in the middle so screen readers still hear
   "Top pick" first.

   Heights follow the reference: second and third place step down against the
   same baseline, while the winner gets the tallest plinth and the only medal
   ring.
--------------------------------------------------------------------------- */

type Place = 1 | 2 | 3;

const PLACE_STYLES: Record<
  Place,
  {
    label: string;
    column: string;
    plinth: string;
    medal: string;
    medalSize: number;
    numeral: string;
    tint: string;
  }
> = {
  1: {
    label: "Top pick",
    column: "col-start-2",
    plinth: "h-28 border-t-2 border-t-ok/70 sm:h-36",
    medal: "size-16 sm:size-20",
    medalSize: 60,
    numeral: "text-4xl sm:text-6xl",
    tint: "bg-surface",
  },
  2: {
    label: "Runner-up",
    column: "col-start-1",
    plinth: "h-20 sm:h-24",
    medal: "size-12 sm:size-14",
    medalSize: 46,
    numeral: "text-2xl sm:text-4xl",
    tint: "bg-bg-subtle/80",
  },
  3: {
    label: "Third place",
    column: "col-start-3",
    plinth: "h-14 sm:h-16",
    medal: "size-10 sm:size-12",
    medalSize: 38,
    numeral: "text-xl sm:text-3xl",
    tint: "bg-bg-subtle/80",
  },
};

function StarBadge() {
  return (
    <span
      aria-hidden
      className="absolute -bottom-2 left-1/2 grid size-5 -translate-x-1/2 place-items-center rounded-full border border-ok/40 bg-surface text-ok shadow-sm"
    >
      <svg viewBox="0 0 24 24" className="size-3" fill="currentColor">
        <path d="M12 2.5l2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 16.91l-5.64 2.97 1.08-6.29L2.87 9.14l6.31-.92L12 2.5z" />
      </svg>
    </span>
  );
}

function PodiumStep({
  item,
  place,
  selected,
  onSelect,
}: {
  item: MaterialItem;
  place: Place;
  selected: boolean;
  onSelect: (id: number) => void;
}) {
  const style = PLACE_STYLES[place];
  const score = Math.round(item.match_score);

  return (
    <li
      className={cn(
        "col-start-1 row-start-1 flex min-w-0",
        style.column,
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        aria-pressed={selected}
        aria-label={`${style.label}: ${item.common_name} (${item.name}), match score ${score}. Click to show its pack preview.`}
        className="group flex w-full cursor-pointer flex-col items-center justify-end gap-2 rounded-xl text-center outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <div className="flex min-w-0 flex-col items-center gap-1 px-0.5">
          <span
            className={cn(
              "text-[9px] font-semibold uppercase tracking-[0.14em] sm:text-[10px]",
              place === 1 ? "text-ok" : "text-fg-subtle",
            )}
          >
            {style.label}
          </span>
          <span
            title={item.common_name}
            className="line-clamp-2 max-w-full text-[11.5px] font-bold leading-[1.15] text-fg sm:text-[13px]"
          >
            {item.common_name}
          </span>
          <span
            title={item.name}
            className="line-clamp-1 max-w-full text-[10px] leading-tight text-fg-subtle sm:text-[11px]"
          >
            {item.name}
          </span>
          <div className="mt-0.5 flex items-center justify-center">
            {place === 1 ? (
              <ScoreRing score={item.match_score} />
            ) : (
              <span className="num rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-fg-muted">
                score {score}
              </span>
            )}
          </div>
        </div>

        <div
          className={cn(
            "relative grid place-items-center rounded-full border-2 bg-surface transition-shadow",
            style.medal,
            place === 1 ? "border-ok/45" : "border-line",
            selected && "ring-2 ring-accent/50 ring-offset-2 ring-offset-bg",
          )}
        >
          <Thumb
            src={materialImageSrc(item.name, style.medalSize)}
            alt={item.common_name}
            size={style.medalSize}
            className="rounded-full border-0"
            fallback={<MaterialStack name={item.name} size={style.medalSize} />}
          />
          {place === 1 && <StarBadge />}
        </div>

        <div
          className={cn(
            "relative flex w-full flex-col items-center justify-start rounded-t-2xl border border-b-0 border-line px-1 pt-2.5 transition-colors sm:pt-3",
            style.plinth,
            style.tint,
            selected && "border-accent/60 bg-accent-tint-subtle",
            "group-hover:border-line-strong",
          )}
        >
          <span
            className={cn(
              "num font-semibold leading-none tracking-tight",
              style.numeral,
              place === 1 ? "text-fg" : "text-fg-muted",
            )}
          >
            {place}
          </span>
          {place === 1 ? (
            <span className="mt-1.5 hidden text-[9px] font-semibold uppercase tracking-[0.14em] text-fg-subtle sm:block">
              Best match
            </span>
          ) : null}
          {selected ? (
            <span className="mt-auto mb-2 rounded-full border border-accent/30 bg-surface px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-wider text-accent">
              Preview
            </span>
          ) : null}
        </div>
      </button>
    </li>
  );
}

export function Podium({
  items,
  selectedId,
  onSelect,
}: {
  /** Ranked materials in order: first place first. At most three are shown. */
  items: MaterialItem[];
  selectedId?: number | null;
  onSelect: (id: number) => void;
}) {
  const top = items.slice(0, 3);
  if (top.length === 0) return null;

  return (
    <ol
      aria-label="Top recommended materials"
      className="grid grid-cols-[1fr_1.28fr_1fr] items-end gap-1.5 sm:gap-4"
    >
      {top.map((item, index) => {
        const place = (index + 1) as Place;
        return (
          <PodiumStep
            key={item.id}
            item={item}
            place={place}
            selected={selectedId === item.id}
            onSelect={onSelect}
          />
        );
      })}
    </ol>
  );
}
