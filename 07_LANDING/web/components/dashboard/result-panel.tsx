"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  runRecommendation,
  type MaterialItem,
  type RecommendResponse,
} from "@/lib/api";
import { Check, CircleCheck, TriangleAlert } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   ResultPanel — the showcase for what the engine returns.

   Two result grades, mirroring the material database's own confidence model:
     validated  a published figure for this film family
     indicative an approximate figure — still sourced, still disclosed

   Unsuitable candidates stay visible but quiet: seeing *why* a film fails is
   half the value of the tool.
--------------------------------------------------------------------------- */

const SUITABILITY_STYLES: Record<string, string> = {
  "Top Recommended": "border-ok/40 bg-ok-soft text-ok",
  "Suitable Alternative": "border-refuse/40 bg-refuse-soft text-refuse",
  "Not Recommended": "border-error/35 bg-error-soft/60 text-error",
};

function MaterialCard({ item, index }: { item: MaterialItem; index: number }) {
  const suitable = item.suitability !== "Not Recommended";
  const badge = SUITABILITY_STYLES[item.suitability] ?? SUITABILITY_STYLES["Not Recommended"];

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border p-4 transition-colors",
        suitable ? "border-line bg-surface-2/80" : "border-line/60 bg-surface/40 opacity-80",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-fg-subtle">#{item.rank}</span>
            <h4 className="text-[15px] font-bold tracking-tight text-fg">{item.common_name}</h4>
            <span className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
              {item.name}
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-fg-subtle">{item.example_products}</p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
            badge,
          )}
        >
          {item.suitability === "Top Recommended" && <CircleCheck size={12} strokeWidth={2} />}
          {item.suitability === "Not Recommended" && <TriangleAlert size={12} strokeWidth={2} />}
          {item.suitability}
          <span className="font-normal opacity-80">· {Math.round(item.match_score)}</span>
        </span>
      </div>

      <p className="text-[12.5px] leading-relaxed text-fg-muted">{item.suitability_reason}</p>

      <div className="grid grid-cols-2 gap-2 border-t border-line/60 pt-2.5 text-[11px] sm:grid-cols-4">
        {(
          [
            ["OTR", `${item.otr_min.toLocaleString()} – ${item.otr_max.toLocaleString()} ${item.otr_unit}`],
            ["WVTR", `${item.wvtr_min} – ${item.wvtr_max} ${item.wvtr_unit}`],
            ["Thickness", `${item.thickness_min_microns} – ${item.thickness_max_microns} µm`],
            ["Cost", `≈ ₹${item.cost_per_sqm_inr_approx} / m²`],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line/60 bg-surface p-2">
            <span className="block text-[10px] uppercase tracking-wider text-fg-subtle">{label}</span>
            <span className="mt-0.5 block truncate font-medium tabular-nums text-fg" title={value}>
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-fg-subtle">
        <span>
          Fat resistance: <strong className="font-semibold text-fg">{item.fat_resistance}</strong>
        </span>
        <span>·</span>
        <span>{item.sustainability_tag}</span>
        <span>·</span>
        <span
          className={cn(
            "inline-flex items-center gap-1",
            item.confidence_grade === "validated" ? "font-semibold text-ok" : "text-refuse",
          )}
        >
          {item.confidence_grade === "validated" && <Check size={10} strokeWidth={2.4} />}
          {item.confidence_grade}
        </span>
        <span>·</span>
        <span className="truncate" title={item.source_citation}>
          {item.source_citation}
        </span>
      </div>
    </motion.li>
  );
}

export function ResultPanel({
  request,
  onRevise,
}: {
  request: unknown;
  /** Returns the user to a wizard step to change inputs. */
  onRevise: (step: number) => void;
}) {
  const reduced = useReducedMotion();
  const [state, setState] = React.useState<
    | { phase: "running" }
    | { phase: "done"; data: RecommendResponse }
    | { phase: "error"; message: string }
  >({ phase: "running" });

  React.useEffect(() => {
    const controller = new AbortController();
    setState({ phase: "running" });
    runRecommendation(request, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) setState({ phase: "done", data: result.data });
      else setState({ phase: "error", message: result.error });
    });
    return () => controller.abort();
  }, [request]);

  if (state.phase === "running") {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <div className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        <p className="text-xs font-medium text-fg-muted">
          Scoring every material in the database against your inputs…
        </p>
      </div>
    );
  }

  if (state.phase === "error") {
    return (
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-2.5 rounded-xl border border-refuse/40 bg-refuse-soft p-3.5">
          <TriangleAlert size={16} strokeWidth={1.8} className="mt-0.5 shrink-0 text-refuse" />
          <div className="text-[13px] leading-relaxed text-fg-muted">
            <span className="font-semibold text-fg">Engine unreachable.</span>{" "}
            {state.message} Meanwhile, the request below is exactly what the
            engine would receive — hand it to the computing half as-is.
          </div>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-line bg-bg-subtle p-4 font-mono text-[11px] leading-relaxed text-fg-muted">
          {JSON.stringify(request, null, 2)}
        </pre>
        <button
          type="button"
          onClick={() => onRevise(0)}
          className="self-start rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:text-fg"
        >
          Revise inputs
        </button>
      </div>
    );
  }

  const { data } = state;
  const top = data.recommendations.filter((r) => r.suitability !== "Not Recommended");
  const rejected = data.recommendations.filter((r) => r.suitability === "Not Recommended");

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-4 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Recommendation · {data.total_evaluated} materials evaluated
          </p>
          <p className="mt-1.5 max-w-prose text-[13px] leading-relaxed text-fg-muted">
            Ranked from the material database against your exact inputs. The
            binding constraints below are the reasons the answer looks the way
            it does — change one and the ranking changes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRevise(0)}
          className="rounded-lg border border-line bg-surface-2 px-3.5 py-2 text-xs font-semibold text-fg-muted transition-colors hover:text-fg"
        >
          Revise inputs
        </button>
      </div>

      {data.binding_constraints.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-xl border border-accent/25 bg-accent-soft p-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
            Binding constraints
          </span>
          <ul className="flex flex-col gap-1">
            {data.binding_constraints.map((constraint) => (
              <li key={constraint} className="text-[12.5px] leading-relaxed text-fg">
                · {constraint}
              </li>
            ))}
          </ul>
        </div>
      )}

      <ol className="flex flex-col gap-2.5">
        {top.map((item, index) => (
          <MaterialCard key={item.id} item={item} index={index} />
        ))}
      </ol>

      {rejected.length > 0 && (
        <details className="group rounded-2xl border border-line/60 bg-surface/40 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-semibold text-fg-muted transition-colors hover:text-fg">
            <span className="flex items-center gap-1.5">
              <span className="text-[10px] transition-transform group-open:rotate-90">▶</span>
              Why {rejected.length} materials were ruled out
            </span>
            <span className="text-[10px] font-normal uppercase tracking-wider text-fg-subtle">
              expand
            </span>
          </summary>
          <ol className="mt-3 flex flex-col gap-2.5">
            {rejected.map((item, index) => (
              <MaterialCard key={item.id} item={item} index={index} />
            ))}
          </ol>
        </details>
      )}

      <p className="text-[11px] leading-relaxed text-fg-subtle">
        Values are published figures at stated test conditions with per-row
        citations — not measurements of a specific supplier&apos;s film. Rankings
        reflect the priorities you set in step 4.
      </p>
    </motion.div>
  );
}
