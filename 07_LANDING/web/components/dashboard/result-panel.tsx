"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  requestRecommendation,
  isRefusal,
  prettyUnit,
  RequestFailure,
  type FailureKind,
  type RecommendResponse,
  type MaterialItem,
  type EliminatedItem,
} from "@/lib/api";
import { materialImageSrc } from "@/lib/image-source";
import { Thumb } from "@/components/dashboard/thumb";
import { MaterialStack } from "@/components/dashboard/material-stack";
import { PackagePreview } from "@/components/dashboard/package-preview";
import { Check, CircleCheck, Eye, TriangleAlert } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   ResultPanel — the showcase for what the engine returns.

   The engine's response is richer than a ranking: a computed requirement with
   derivation notes, one recommendation with alternatives, an elimination list
   with margins, warnings, and — a first-class outcome — a refusal that names
   the missing input and how to supply it. A refusal is rendered as an answer,
   per API_CONTRACT.md §5.
--------------------------------------------------------------------------- */

function SpecChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line/60 bg-surface p-2">
      <span className="block text-[10px] uppercase tracking-wider text-fg-subtle">{label}</span>
      <span className="mt-0.5 block truncate font-medium tabular-nums text-fg" title={value}>
        {value}
      </span>
    </div>
  );
}

function MaterialCard({
  item,
  index,
  preview,
  previewed,
  onPreview,
}: {
  item: MaterialItem;
  index: number;
  /** The illustration drawn inside this card, above its own facts. */
  preview?: React.ReactNode;
  /** Whether the preview currently shows this card's material. */
  previewed?: boolean;
  /** Given to the alternatives: switches the preview over to this material. */
  onPreview?: () => void;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface-2/80 p-4"
    >
      {preview}

      <div className="flex items-start gap-3">
        <Thumb
          src={materialImageSrc(item.name, 44)}
          alt={item.common_name}
          size={44}
          fallback={<MaterialStack name={item.name} size={44} />}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-fg-subtle">#{item.rank}</span>
            <h4 className="text-[15px] font-bold tracking-tight text-fg">{item.common_name}</h4>
            <span className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
              {item.name}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-ok/40 bg-ok-soft px-2 py-0.5 text-[10.5px] font-semibold text-ok">
              <CircleCheck size={11} strokeWidth={2.2} />
              score {Math.round(item.match_score)}
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-fg-subtle">{item.example_products}</p>
        </div>
        {onPreview && (
          <button
            type="button"
            onClick={onPreview}
            aria-pressed={Boolean(previewed)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors",
              previewed
                ? "border-accent bg-accent-soft text-fg"
                : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg",
            )}
          >
            <Eye size={12} strokeWidth={1.8} />
            {previewed ? "In preview" : "Preview"}
          </button>
        )}
      </div>

      <p className="text-[12.5px] leading-relaxed text-fg-muted">{item.reasoning}</p>

      <div className="grid grid-cols-2 gap-2 border-t border-line/60 pt-2.5 sm:grid-cols-4">
        <SpecChip label="OTR" value={item.otr_range} />
        <SpecChip label="WVTR" value={item.wvtr_range} />
        <SpecChip label="Thickness" value={item.thickness_range_microns} />
        <SpecChip
          label="Cost"
          value={`≈ ₹${item.cost_per_sqm_inr_approx} / m²`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-fg-subtle">
        <span>
          Est. shelf life{" "}
          <strong className="font-semibold text-fg">
            {Math.round(item.estimated_shelf_life_days)} days
          </strong>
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

function EliminatedList({ items }: { items: EliminatedItem[] }) {
  return (
    <details className="group rounded-2xl border border-line/60 bg-surface/40 p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-semibold text-fg-muted transition-colors hover:text-fg">
        <span className="flex items-center gap-1.5">
          <span className="text-[10px] transition-transform group-open:rotate-90">▶</span>
          Why {items.length} materials were ruled out
        </span>
        <span className="text-[10px] font-normal uppercase tracking-wider text-fg-subtle">
          expand
        </span>
      </summary>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-1 rounded-xl border border-line/50 bg-surface p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-fg">{item.common_name}</span>
              <span className="rounded-full border border-error/35 bg-error-soft px-2 py-0.5 text-[10px] font-semibold text-error">
                {item.failed_constraint}
              </span>
            </div>
            <p className="text-[12px] leading-relaxed text-fg-muted">{item.reason}</p>
            <p className="text-[11px] tabular-nums text-fg-subtle">
              required {item.required_value} · actual {item.actual_value} · margin {item.margin}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function ResultPanel({
  request,
  onRevise,
}: {
  request: import("@/lib/api").RecommendRequest;
  /** Returns the user to a wizard step to change inputs. */
  onRevise: (step: number) => void;
}) {
  const reduced = useReducedMotion();
  const [state, setState] = React.useState<
    | { phase: "running" }
    | { phase: "done"; data: RecommendResponse }
    | { phase: "error"; message: string; kind: FailureKind | "unknown" }
  >({ phase: "running" });
  /** Bumping this re-runs the request without asking the user to re-enter data. */
  const [attempt, setAttempt] = React.useState(0);
  /** Which ranked material the picture above the list is showing. */
  const [previewId, setPreviewId] = React.useState<number | null>(null);
  const previewRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    setState({ phase: "running" });
    /* A new answer brings new ids, so an old selection points at nothing. */
    setPreviewId(null);
    requestRecommendation(request, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setState({ phase: "done", data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          phase: "error",
          message:
            error instanceof RequestFailure
              ? error.message
              : "Something went wrong talking to the engine.",
          kind: error instanceof RequestFailure ? error.kind : "unknown",
        });
      },
    );
    return () => controller.abort();
  }, [request, attempt]);

  if (state.phase === "running") {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <div className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        <p className="text-xs font-medium text-fg-muted">
          Computing the barrier requirement, then scoring every material…
        </p>
      </div>
    );
  }

  if (state.phase === "error") {
    /* "We could not reach the engine" is almost always the engine being down,
       not a bad input, so offer a retry first and keep the shell incantation to
       development builds — a person judging the demo should not be told to run
       uvicorn. */
    /** No answer at all (down, refused, or too slow) — as opposed to a bad reply. */
    const unreachable = state.kind === "network" || state.kind === "timeout";
    return (
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-2.5 rounded-xl border border-refuse/40 bg-refuse-soft p-3.5">
          <TriangleAlert size={16} strokeWidth={1.8} className="mt-0.5 shrink-0 text-refuse" />
          <div className="flex flex-col gap-1">
            <p className="text-[13px] leading-relaxed text-fg-muted">
              <span className="font-semibold text-fg">Engine problem.</span> {state.message}
            </p>
            <p className="text-[12.5px] leading-relaxed text-fg-subtle">
              {unreachable
                ? "The recommendation service is not answering. Your inputs are saved — retry in a moment, or revise them."
                : "Your inputs are saved — retry, or revise them."}
              {process.env.NODE_ENV === "development" && unreachable && (
                <>
                  {" "}
                  The engine is a separate process: run{" "}
                  <code className="rounded border border-line bg-surface px-1 py-0.5 text-[11.5px] text-fg">
                    npm run backend
                  </code>{" "}
                  once, leave it running, then retry.
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className="rounded-lg border border-accent/50 bg-accent-soft px-4 py-2 text-xs font-semibold text-fg transition-colors hover:border-accent"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => onRevise(0)}
            className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:text-fg"
          >
            Revise inputs
          </button>
        </div>
      </div>
    );
  }

  const { data } = state;

  /* ----------------------------------------------------------- Pack preview

     The picture is the top pick's, and picking an alternative moves it there
     rather than drawing a second canvas. `previewId` can only ever hold an id
     from this response, so a stale one falls back to the recommendation. */
  const ranked = data.recommendation ? [data.recommendation, ...data.alternatives] : [];
  const shown = ranked.find((item) => item.id === previewId) ?? data.recommendation;
  const showingAlternative = Boolean(
    shown && data.recommendation && shown.id !== data.recommendation.id,
  );
  const showInPreview = (id: number) => {
    setPreviewId(id);
    /* The picture sits above the list, so a tap further down has to bring it
       back into view or the change happens off-screen. */
    requestAnimationFrame(() =>
      previewRef.current?.scrollIntoView({
        block: "nearest",
        behavior: reduced ? "auto" : "smooth",
      }),
    );
  };

  /* ------------------------------------------------------------- Refusal */
  if (isRefusal(data) && data.refusal) {
    return (
      <motion.div
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col gap-4 p-5 sm:p-6"
      >
        <div className="rounded-xl border border-refuse/40 bg-refuse-soft p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-refuse">
            Cannot answer yet · {data.status}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg">{data.refusal.reason}</p>
        </div>

        <ul className="flex flex-col gap-2">
          {data.refusal.missing.map((item) => (
            <li key={item.parameter} className="rounded-xl border border-line bg-surface-2 p-3.5">
              <p className="text-[13px] font-semibold text-fg">{item.parameter}</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-fg-muted">
                {item.why_needed}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-fg-subtle">
                How to supply: {item.how_to_supply}
              </p>
            </li>
          ))}
        </ul>

        {data.refusal.nearest_candidate && (
          <div className="rounded-xl border border-line bg-surface-2 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-subtle">
              Closest candidate
            </p>
            <p className="mt-1 text-[13px] text-fg">
              {data.refusal.nearest_candidate.common_name} —{" "}
              <span className="text-fg-muted">{data.refusal.nearest_candidate.reason}</span>{" "}
              <span className="tabular-nums text-fg-subtle">
                ({data.refusal.nearest_candidate.margin})
              </span>
            </p>
          </div>
        )}

        <p className="text-[12.5px] font-medium text-fg-muted">
          Next best action: {data.refusal.next_best_action}
        </p>

        <button
          type="button"
          onClick={() => onRevise(0)}
          className="self-start rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-deep"
        >
          Supply the missing input
        </button>
      </motion.div>
    );
  }

  /* --------------------------------------------------------------- Answer */
  const requirement = data.requirement;
  const map = requirement?.map_gas_composition ?? null;

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-4 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            {data.commodity} · {data.total_survived} of {data.total_evaluated} materials qualify
          </p>
          <p className="mt-1.5 max-w-prose text-[13px] leading-relaxed text-fg-muted">
            {data.summary_reasoning}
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

      {/* The computed requirement — the durable, transferable output. */}
      {requirement && (
        <div className="rounded-2xl border border-line bg-bg-subtle p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Required barrier · binding constraint {requirement.binding_constraint}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface p-3">
              <span className="block text-[10px] uppercase tracking-wider text-fg-subtle">
                WVTR ceiling
              </span>
              <span className="mt-0.5 block text-lg font-semibold tabular-nums text-fg">
                {requirement.wvtr_required.value}{" "}
                <span className="text-xs font-normal text-fg-subtle">
                  {prettyUnit(requirement.wvtr_required.unit)}
                </span>
              </span>
            </div>
            <div className="rounded-xl border border-line bg-surface p-3">
              <span className="block text-[10px] uppercase tracking-wider text-fg-subtle">
                OTR requirement
              </span>
              <span className="mt-0.5 block text-lg font-semibold tabular-nums text-fg">
                {requirement.otr_required.value}{" "}
                <span className="text-xs font-normal text-fg-subtle">
                  {prettyUnit(requirement.otr_required.unit)}
                </span>
              </span>
            </div>
          </div>
          {map && (
            <p className="mt-3 text-[12px] tabular-nums text-fg-muted">
              MAP gas composition:{" "}
              {Object.entries(map)
                .map(([gas, pct]) => `${gas} ${pct}%`)
                .join(" · ")}
            </p>
          )}
          <ul className="mt-3 flex flex-col gap-1 border-t border-line/60 pt-2.5">
            {requirement.derivation_notes.map((note) => (
              <li key={note} className="text-[11.5px] leading-relaxed text-fg-subtle">
                · {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* The recommendation and its alternatives. */}
      {data.recommendation && (
        <>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Recommended
          </p>
          <ol className="flex flex-col gap-2.5">
            <MaterialCard
              item={data.recommendation}
              index={0}
              preview={
                shown && (
                  <div ref={previewRef} className="flex flex-col gap-2">
                    <PackagePreview material={shown.name} commonName={shown.common_name} />
                    {showingAlternative && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                        <span className="text-[11.5px] leading-relaxed text-fg-muted">
                          Showing the pack for alternative #{shown.rank}, {shown.common_name}. The
                          top pick is{" "}
                          <strong className="font-semibold text-fg">
                            {data.recommendation?.common_name}
                          </strong>
                          .
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewId(null)}
                          className="rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg"
                        >
                          Back to top pick
                        </button>
                      </div>
                    )}
                  </div>
                )
              }
            />
            {data.alternatives.map((item, index) => (
              <MaterialCard
                key={item.id}
                item={item}
                index={index + 1}
                previewed={shown?.id === item.id}
                onPreview={() => showInPreview(item.id)}
              />
            ))}
          </ol>
        </>
      )}

      {data.eliminated_materials.length > 0 && (
        <EliminatedList items={data.eliminated_materials} />
      )}

      {data.warnings.length > 0 && (
        <ul className="flex flex-col gap-1.5 rounded-xl border border-refuse/30 bg-refuse-soft/60 p-3.5">
          {data.warnings.map((warning) => (
            <li key={warning} className="flex items-start gap-2 text-[12px] leading-relaxed text-fg-muted">
              <TriangleAlert size={13} strokeWidth={2} className="mt-0.5 shrink-0 text-refuse" />
              {warning}
            </li>
          ))}
        </ul>
      )}

      <p className="text-[11px] leading-relaxed text-fg-subtle">
        Values are published figures at stated test conditions with per-row citations — not
        measurements of a specific supplier&apos;s film.
      </p>
    </motion.div>
  );
}
