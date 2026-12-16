"use client";

import * as React from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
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
import { Counter } from "@/components/ui/counter";
import { ConfettiBurst } from "@/components/dashboard/confetti-burst";
import { ScoreRing } from "@/components/dashboard/score-ring";
import { Podium } from "@/components/dashboard/podium";

/*
   The celebration is rare by design: once per page load, on the first answer
   the engine actually returns (never on refusals, retries, or revisions).
*/
let celebratedThisSession = false;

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
  hero,
}: {
  item: MaterialItem;
  index: number;
  /** The illustration drawn inside this card, above its own facts. */
  preview?: React.ReactNode;
  /** Whether the preview currently shows this card's material. */
  previewed?: boolean;
  /** Given to the alternatives: switches the preview over to this material. */
  onPreview?: () => void;
  /** The top pick: carries the animated match-score ring instead of the pill. */
  hero?: boolean;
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
            {!hero && (
              <span className="inline-flex items-center gap-1 rounded-full border border-ok/40 bg-ok-soft px-2 py-0.5 text-[10.5px] font-semibold text-ok">
                <CircleCheck size={11} strokeWidth={2.2} />
                score {Math.round(item.match_score)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[12px] text-fg-subtle">{item.example_products}</p>
        </div>
        {hero && <ScoreRing score={item.match_score} />}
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

type RequirementSpec = NonNullable<RecommendResponse["requirement"]>;

function decimalPlaces(value: number): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
  const fixed = Math.abs(value).toFixed(6).replace(/0+$/, "");
  const dot = fixed.indexOf(".");
  if (dot === -1) return 0;
  const places = fixed.length - dot - 1;
  return Math.abs(value) >= 0.05 ? 2 : Math.min(6, places);
}

const BINDING_LABELS: Record<string, string> = {
  MOISTURE_GAIN: "Moisture protection",
  OXYGEN_UPTAKE: "Oxygen protection",
  OXIDATION: "Oxidation protection",
  FAT_OXIDATION: "Fat oxidation",
  RESPIRATION_EQUILIBRIUM: "Respiration balance",
};

function bindingLabel(code: string): string {
  if (!code) return "";
  if (BINDING_LABELS[code]) return BINDING_LABELS[code];
  return code
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function gasLabel(key: string): string {
  const labels: Record<string, string> = { o2_pct: "O\u2082", co2_pct: "CO\u2082", n2_pct: "N\u2082" };
  return labels[key] ?? key.replace(/_pct$/i, "").toUpperCase();
}

function RequirementSummary({
  requirement,
  summary,
}: {
  requirement: RequirementSpec;
  /** Human-readable answer summary; kept collapsed with the working notes. */
  summary?: string;
}) {
  const map = requirement.map_gas_composition ?? null;
  const notes = requirement.derivation_notes ?? [];
  const binding = bindingLabel(requirement.binding_constraint);
  const hasDetails = Boolean(summary) || notes.length > 0;

  return (
    <div className="rounded-2xl border border-line bg-bg-subtle/70 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
          Required barrier
        </p>
        {binding && (
          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
            Binding constraint · {binding}
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-3">
          <span className="block text-[10px] uppercase tracking-wider text-fg-subtle">
            WVTR ceiling
          </span>
          <span className="mt-0.5 block text-lg font-semibold tabular-nums text-fg">
            <Counter
              value={requirement.wvtr_required.value}
              decimals={decimalPlaces(requirement.wvtr_required.value)}
              duration={1.2}
              className="text-lg font-semibold text-fg"
            />{" "}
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
            <Counter
              value={requirement.otr_required.value}
              decimals={decimalPlaces(requirement.otr_required.value)}
              duration={1.2}
              className="text-lg font-semibold text-fg"
            />{" "}
            <span className="text-xs font-normal text-fg-subtle">
              {prettyUnit(requirement.otr_required.unit)}
            </span>
          </span>
        </div>
      </div>
      {map && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
            MAP gas
          </span>
          {Object.entries(map).map(([gas, pct]) => (
            <span
              key={gas}
              className="num rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] text-fg-muted"
            >
              <span className="font-semibold text-fg">{gasLabel(gas)}</span> {pct}%
            </span>
          ))}
        </div>
      )}
      {hasDetails && (
        <details className="group mt-3 border-t border-line/60 pt-2.5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg">
            <span className="flex items-center gap-1.5">
              <span className="text-[9px] transition-transform group-open:rotate-90">▶</span>
              How this was worked out
            </span>
            <span className="text-[10px] font-normal uppercase tracking-wider text-fg-subtle">
              expand
            </span>
          </summary>
          <div className="mt-2 flex flex-col gap-1.5">
            {summary && (
              <p className="text-[11.5px] leading-relaxed text-fg-muted">{summary}</p>
            )}
            {notes.map((note) => (
              <p key={note} className="text-[11px] leading-relaxed text-fg-subtle">
                · {note}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function WarningsBox({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1.5 rounded-xl border border-refuse/30 bg-refuse-soft/60 p-3.5">
      {warnings.map((warning) => (
        <li key={warning} className="flex items-start gap-2 text-[12px] leading-relaxed text-fg-muted">
          <TriangleAlert size={13} strokeWidth={2} className="mt-0.5 shrink-0 text-refuse" />
          {warning}
        </li>
      ))}
    </ul>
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
  /** First successful answer only — ConfettiBurst clears it when done. */
  const [celebrate, setCelebrate] = React.useState(false);
  const celebrateDone = React.useCallback(() => setCelebrate(false), []);

  React.useEffect(() => {
    const controller = new AbortController();
    setState({ phase: "running" });
    requestRecommendation(request, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) {
          setState({ phase: "done", data });
          if (data.recommendation && !celebratedThisSession) {
            celebratedThisSession = true;
            setCelebrate(true);
          }
        }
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

  /* Loading → answer → error share one AnimatePresence at the bottom of the
     component, so the phase change is one continuous motion instead of a jump
     cut: the spinner leaves up and away, the answer rises in after it. */
  let content: React.ReactNode = null;

  if (state.phase === "running") {
    content = (
      <motion.div
        key="running"
        exit={reduced ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.15, ease: "easeIn" }}
        className="flex flex-col items-center gap-3 py-12"
      >
        <div className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        <p className="text-xs font-medium text-fg-muted">
          Computing the barrier requirement, then scoring every material…
        </p>
      </motion.div>
    );
  } else if (state.phase === "error") {
    /* "We could not reach the engine" is almost always the engine being down,
       not a bad input, so offer a retry first and keep the shell incantation to
       development builds — a person judging the demo should not be told to run
       uvicorn. */
    /** No answer at all (down, refused, or too slow) — as opposed to a bad reply. */
    const unreachable = state.kind === "network" || state.kind === "timeout";
    content = (
      <motion.div
        key="error"
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col gap-4 p-5 sm:p-6"
      >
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
      </motion.div>
    );
  } else if (state.phase === "done") {
    content = (
      <DonePanel
        key="done"
        data={state.data}
        celebrate={celebrate}
        onCelebrateDone={celebrateDone}
        onRevise={onRevise}
      />
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {content}
    </AnimatePresence>
  );
}

/* ---------------------------------------------------------------------------
   DonePanel — the engine answered. It mounts inside ResultPanel's shared
   AnimatePresence, so loading → answer is one continuous motion instead of a
   jump cut; remounting per answer also resets the pack-preview selection.
--------------------------------------------------------------------------- */

function DonePanel({
  data,
  celebrate,
  onCelebrateDone,
  onRevise,
}: {
  data: RecommendResponse;
  celebrate: boolean;
  onCelebrateDone: () => void;
  onRevise: (step: number) => void;
}) {
  const reduced = useReducedMotion();
  /** Which ranked material the picture above the list is showing. */
  const [previewId, setPreviewId] = React.useState<number | null>(null);
  const previewRef = React.useRef<HTMLDivElement>(null);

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
        key="refusal"
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col gap-4 p-5 sm:p-6"
      >
        <div className="rounded-xl border border-refuse/40 bg-refuse-soft p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-refuse">
            Cannot answer yet · {data.status}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg">{data.refusal.reason}</p>
        </div>

        {data.refusal.missing.length > 0 && (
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
        )}

        {data.requirement && <RequirementSummary requirement={data.requirement} />}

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

        {data.eliminated_materials.length > 0 && (
          <EliminatedList items={data.eliminated_materials} />
        )}

        <WarningsBox warnings={data.warnings} />

        <p className="text-[12.5px] font-medium text-fg-muted">
          Next best action: {data.refusal.next_best_action}
        </p>

        <button
          type="button"
          onClick={() => onRevise(0)}
          className="self-start rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-deep"
        >
          {data.refusal.missing.length > 0 ? "Supply the missing input" : "Revise inputs"}
        </button>
      </motion.div>
    );
  }

  /* --------------------------------------------------------------- Answer */
  const requirement = data.requirement;

  return (
    <motion.div
      key="answer"
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col gap-4 p-5 sm:p-6"
    >
      {celebrate && <ConfettiBurst onDone={onCelebrateDone} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
          {data.commodity} · {data.total_survived} of {data.total_evaluated} materials qualify
        </p>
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
        <RequirementSummary requirement={requirement} summary={data.summary_reasoning} />
      )}

      {/* The top three candidates as an awards podium. */}
      {data.recommendation && (
        <section className="flex flex-col gap-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Recommended
          </p>
          <Podium items={ranked.slice(0, 3)} selectedId={shown?.id} onSelect={showInPreview} />
        </section>
      )}

      {/* One shared pack stage; clicking a podium step switches the material. */}
      {shown && (
        <div ref={previewRef} className="flex flex-col gap-2">
          <PackagePreview material={shown.name} commonName={shown.common_name} />
          {showingAlternative && data.recommendation && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2">
              <span className="text-[11.5px] leading-relaxed text-fg-muted">
                Showing the pack for alternative #{shown.rank}, {shown.common_name}. The top pick
                is{" "}
                <strong className="font-semibold text-fg">
                  {data.recommendation.common_name}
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
      )}

      {/* Full fields and reasoning stay available, collapsed by default. */}
      {data.recommendation && (
        <details className="group rounded-2xl border border-line/60 bg-surface/40 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-semibold text-fg-muted transition-colors hover:text-fg">
            <span className="flex items-center gap-1.5">
              <span className="text-[10px] transition-transform group-open:rotate-90">▶</span>
              Compare full specifications and reasoning
            </span>
            <span className="text-[10px] font-normal uppercase tracking-wider text-fg-subtle">
              expand
            </span>
          </summary>
          <ol className="mt-3 flex flex-col gap-2.5">
            <MaterialCard item={data.recommendation} index={0} hero />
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
        </details>
      )}

      {data.eliminated_materials.length > 0 && (
        <EliminatedList items={data.eliminated_materials} />
      )}

      <WarningsBox warnings={data.warnings} />

      <p className="text-[11px] leading-relaxed text-fg-subtle">
        Values are published figures at stated test conditions with per-row citations — not
        measurements of a specific supplier&apos;s film.
      </p>
    </motion.div>
  );
}
