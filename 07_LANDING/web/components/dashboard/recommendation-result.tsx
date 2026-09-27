"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Activity,
  Ban,
  ChevronRight,
  CircleCheck,
  Gauge,
  Info,
  Package,
  ShieldAlert,
  TriangleAlert,
  XCircle,
} from "@/components/ui/icon";
import {
  API_BASE,
  RECOMMEND_PATH,
  RequestFailure,
  plainNumber,
  prettyUnit,
  type RecommendRequest,
  type RecommendResponse,
  type MaterialItem,
  type RequirementSummary,
} from "@/lib/api";
import { PRESETS, type Preset } from "@/components/dashboard/requirement-form";

/* -------------------------------------------------------------------------- */
/* Result state                                                                */
/* -------------------------------------------------------------------------- */

export type ResultState =
  | { phase: "idle" }
  | { phase: "loading"; request: RecommendRequest }
  | { phase: "ok"; request: RecommendRequest; data: RecommendResponse; notes: string[] }
  | { phase: "refusal"; request: RecommendRequest; data: RecommendResponse; notes: string[] }
  | { phase: "failure"; request: RecommendRequest; failure: RequestFailure };

/* -------------------------------------------------------------------------- */
/* Shared bits                                                                 */
/* -------------------------------------------------------------------------- */

const CONSTRAINT_PLAIN: Record<string, string> = {
  MOISTURE_GAIN: "Moisture getting in is what ends this product's life.",
  RESPIRATION_EQUILIBRIUM: "The produce is still breathing, so the film has to let oxygen in.",
  OXIDATION_AND_FAT_MIGRATION: "Oxygen and grease are what end this product's life.",
};

function constraintPlain(code: string): string {
  return CONSTRAINT_PLAIN[code] ?? "The binding failure mode for this product.";
}

/**
 * The refusal heading is read by the user the requirement is written for, so it
 * names the measurement in words. The raw field name stays on the chip beside
 * it, so nothing is hidden from a reader who wants it.
 */
const PARAMETER_PLAIN: Record<string, string> = {
  moisture_pct: "the moisture content when it is packed",
  critical_moisture_pct: "the moisture level at which the product fails",
  desired_shelf_life_days: "the shelf life you need",
};

function parameterPlain(name: string): string {
  return PARAMETER_PLAIN[name] ?? name.replace(/_/g, " ");
}

function Verdict({ tone, icon, label }: { tone: "ok" | "refuse" | "error"; icon: React.ReactNode; label: string }) {
  const classes = {
    ok: "border-ok/35 bg-ok-soft text-ok",
    refuse: "border-refuse/35 bg-refuse-soft text-refuse",
    error: "border-error/35 bg-error-soft text-error",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase",
        classes,
      )}
    >
      {icon}
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[10.5rem_1fr] sm:gap-4">
      <span className="text-[11px] leading-snug tracking-wide text-fg-subtle uppercase">{label}</span>
      <span className="text-[12.5px] leading-relaxed text-fg">{value}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Requirement                                                                 */
/* -------------------------------------------------------------------------- */

function RequirementTile({
  heading,
  value,
  unit,
  direction,
  note,
}: {
  heading: string;
  value: number;
  unit: string;
  direction?: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-4">
      <span className="tag text-fg-subtle">{heading}</span>
      <div className="mt-2 flex flex-wrap items-baseline gap-2">
        <span className="num text-3xl leading-none font-semibold tracking-tight text-fg sm:text-4xl">
          {plainNumber(value)}
        </span>
        <span className="num text-[11.5px] text-fg-muted">{prettyUnit(unit)}</span>
        {direction ? <Badge tone="neutral">{direction}</Badge> : null}
      </div>
      <p className="mt-2.5 text-[11.5px] leading-relaxed text-fg-muted">{note}</p>
    </div>
  );
}

function RequirementCard({
  requirement,
  totalEvaluated,
  totalSurvived,
}: {
  requirement: RequirementSummary;
  totalEvaluated: number;
  totalSurvived: number;
}) {
  const conditions = requirement.conditions;
  const gas = requirement.map_gas_composition;

  return (
    <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Tag tone="accent">Step 2 · the requirement</Tag>
          <h2 className="mt-2 text-lg font-bold tracking-tight text-fg sm:text-xl">
            {constraintPlain(requirement.binding_constraint)}
          </h2>
        </div>
        <Badge tone="neutral" className="shrink-0">
          {requirement.binding_constraint}
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <RequirementTile
          heading="Water vapour ceiling"
          value={requirement.wvtr_required.value}
          unit={requirement.wvtr_required.unit}
          direction={requirement.wvtr_required.direction}
          note="No film above this figure can keep the product inside its limit for the shelf life you asked for."
        />
        <RequirementTile
          heading="Oxygen ceiling"
          value={requirement.otr_required.value}
          unit={requirement.otr_required.unit}
          direction={requirement.otr_required.direction}
          note="Computed from the oxygen the product tolerates over the same period."
        />
      </div>

      {gas ? (
        <div className="mt-3 rounded-2xl border border-line bg-surface-2 p-4">
          <span className="tag text-fg-subtle">Predicted equilibrium atmosphere</span>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {(["o2_pct", "co2_pct", "n2_pct"] as const).map((key) =>
              typeof gas[key] === "number" ? (
                <span key={key} className="text-[12.5px] text-fg-muted">
                  <span className="num text-fg">{plainNumber(gas[key])}%</span>{" "}
                  {key === "o2_pct" ? "oxygen" : key === "co2_pct" ? "carbon dioxide" : "nitrogen"}
                </span>
              ) : null,
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-fg-muted">
        <span>
          <span className="num text-fg">{plainNumber(conditions.storage_temp_c)} °C</span> storage
        </span>
        <span>
          <span className="num text-fg">{plainNumber(conditions.relative_humidity_pct)} %</span> relative humidity
        </span>
        <span className="capitalize">{conditions.storage_type}</span>
        <span>
          <span className="num text-fg">{plainNumber(conditions.transport_duration_hrs)} h</span> in transit
        </span>
        <span className="ml-auto">
          <span className="num text-fg">{totalEvaluated}</span> materials checked ·{" "}
          <span className="num text-fg">{totalSurvived}</span> passed
        </span>
      </div>

      {requirement.derivation_notes.length ? (
        <details className="group mt-4 border-t border-line pt-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[11.5px] font-medium text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
            <ChevronRight size={13} className="transition-transform group-open:rotate-90" />
            How this was worked out
          </summary>
          <ul className="mt-2.5 flex flex-col gap-2">
            {requirement.derivation_notes.map((note) => (
              <li key={note} className="border-l border-line pl-3 text-[11.5px] leading-relaxed text-fg-subtle">
                {note}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Materials                                                                   */
/* -------------------------------------------------------------------------- */

function TechnicalDetails({ item, open = false }: { item: MaterialItem; open?: boolean }) {
  return (
    <details className="group mt-3 border-t border-line pt-2.5" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[11.5px] font-semibold text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-1.5">
          <ChevronRight size={13} className="transition-transform group-open:rotate-90" />
          Technical details
        </span>
        <span className="num text-[10.5px] tracking-wide text-fg-subtle uppercase">
          OTR / WVTR / thickness / cost
        </span>
      </summary>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "OTR", value: item.otr_range },
          { label: "WVTR", value: item.wvtr_range },
          { label: "Thickness", value: item.thickness_range_microns },
          { label: "Approx cost", value: `₹${plainNumber(item.cost_per_sqm_inr_approx)} / m²` },
        ].map((spec) => (
          <div key={spec.label} className="rounded-lg border border-line bg-surface p-2">
            <span className="block text-[10px] tracking-wider text-fg-subtle uppercase">{spec.label}</span>
            <span className="num mt-0.5 block text-[11px] break-words text-fg">{spec.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-fg-muted">
        <span>
          Grease resistance: <strong className="font-semibold text-fg capitalize">{item.fat_resistance}</strong>
        </span>
        <span aria-hidden>·</span>
        <span>
          End of life: <strong className="font-semibold text-fg">{item.sustainability_tag}</strong>
        </span>
        <span aria-hidden>·</span>
        <span>
          Confidence: <strong className="font-semibold text-fg capitalize">{item.confidence_grade}</strong>
        </span>
      </div>

      <p className="mt-2 text-[10.5px] leading-relaxed text-fg-subtle">{item.source_citation}</p>
    </details>
  );
}

function MaterialCard({ item, primary }: { item: MaterialItem; primary?: boolean }) {
  return (
    <article
      className={cn(
        "rounded-card border bg-surface p-5 sm:p-6",
        primary ? "border-line-strong" : "border-line",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={primary ? "accent" : "neutral"}>Rank {item.rank}</Badge>
            <span className="num rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] text-fg-muted">
              {item.name}
            </span>
          </div>

          {/* Translation layer: the everyday name is the heading… */}
          <h3
            className={cn(
              "mt-3 font-bold tracking-tight text-fg",
              primary ? "text-2xl sm:text-3xl" : "text-lg",
            )}
          >
            {item.common_name}
          </h3>
          {/* …and the products it is already used for are the subtitle. */}
          <p className="mt-1 text-[12.5px] leading-relaxed text-fg-muted">{item.example_products}</p>
        </div>

        <div className="shrink-0 text-right">
          <span className="tag text-fg-subtle">Match</span>
          <div className="num mt-1 text-xl font-semibold text-fg">
            {plainNumber(item.match_score)}
            <span className="text-[11px] text-fg-subtle"> / 100</span>
          </div>
        </div>
      </div>

      {primary ? (
        <p className="mt-4 border-l-2 border-accent pl-3.5 text-[13px] leading-relaxed text-fg-muted">
          {item.reasoning}
        </p>
      ) : (
        <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">{item.reasoning}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <CircleCheck size={13} className="text-ok" />
          Meets the ceiling
        </span>
        <span>
          Design life: <span className="num text-fg">{plainNumber(item.estimated_shelf_life_days)}</span> days
        </span>
      </div>

      <TechnicalDetails item={item} open={primary} />
    </article>
  );
}

function EliminatedList({ items }: { items: RecommendResponse["eliminated_materials"] }) {
  const [open, setOpen] = React.useState(false);
  const shown = open ? items : items.slice(0, 3);

  return (
    <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Tag tone="accent">What was ruled out</Tag>
          <h3 className="mt-2 text-[15px] font-semibold tracking-tight text-fg">
            {items.length} material{items.length === 1 ? "" : "s"} failed the requirement — here is the exact margin
          </h3>
        </div>
      </div>

      <ul className="mt-4 flex flex-col">
        {shown.map((item) => (
          <li key={`${item.id}-${item.failed_constraint}`} className="border-t border-line py-3 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="text-[13px] font-semibold text-fg">{item.common_name}</span>
              <span className="num text-[10.5px] text-fg-subtle">{item.name}</span>
              <Badge tone="error" className="ml-auto shrink-0">
                {item.margin}
              </Badge>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-fg-muted">{item.reason}</p>
            <p className="num mt-1 text-[10.5px] text-fg-subtle">
              {item.failed_constraint} · needed {item.required_value} · had {item.actual_value}
            </p>
          </li>
        ))}
      </ul>

      {items.length > 3 ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-3 cursor-pointer text-[11.5px] text-accent underline underline-offset-2 hover:text-accent-deep"
        >
          {open ? "Show fewer" : `Show all ${items.length}`}
        </button>
      ) : null}
    </div>
  );
}

function WarningsCard({ warnings, notes }: { warnings: string[]; notes: string[] }) {
  if (!warnings.length && !notes.length) return null;
  return (
    <div className="rounded-card border border-refuse/30 bg-refuse-soft/25 p-5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-refuse/35 bg-refuse-soft text-refuse">
          <TriangleAlert size={13} />
        </span>
        <div>
          <h3 className="text-[13px] font-semibold text-fg">What the engine had to assume</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {[...notes, ...warnings].map((line) => (
              <li key={line} className="text-[12px] leading-relaxed text-fg-muted">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Refusal                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A refusal is a successful answer (API_CONTRACT.md §5), so it gets its own calm
 * state: amber, not rust, and it names the measurement that would unblock it —
 * the requirement NFR-08 exists for.
 */
function RefusalCard({ data }: { data: RecommendResponse }) {
  const refusal = data.refusal;
  if (!refusal) return null;
  const partial = refusal.partial_results;

  return (
    <div className="rounded-card border border-refuse/35 bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Verdict tone="refuse" icon={<ShieldAlert size={13} />} label="We cannot answer this yet" />
        <Badge tone="refuse">{data.status}</Badge>
      </div>

      <h2 className="mt-4 text-xl font-bold tracking-tight text-fg sm:text-2xl">
        {refusal.missing.length
          ? `One more measurement unlocks this: ${refusal.missing
              .map((item) => parameterPlain(item.parameter))
              .join(", and ")}`
          : "No held material meets the requirement"}
      </h2>
      <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{refusal.reason}</p>

      {refusal.missing.length ? (
        <div className="mt-5 flex flex-col gap-3">
          {refusal.missing.map((item) => (
            <div key={item.parameter} className="rounded-2xl border border-line bg-surface-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="num rounded border border-refuse/35 bg-refuse-soft px-1.5 py-0.5 text-[10.5px] text-refuse">
                  {item.parameter}
                </span>
                <span className="text-[11px] tracking-wide text-fg-subtle uppercase">what is missing</span>
              </div>
              <div className="mt-3 flex flex-col divide-y divide-line">
                <Row label="Why it is needed" value={item.why_needed} />
                <Row label="How to supply it" value={item.how_to_supply} />
                {item.would_unblock.length ? (
                  <Row
                    label="What it unblocks"
                    value={
                      <span className="flex flex-wrap gap-1.5">
                        {item.would_unblock.map((entry) => (
                          <span
                            key={entry}
                            className="num rounded border border-ok/35 bg-ok-soft px-1.5 py-0.5 text-[10.5px] text-ok"
                          >
                            {entry}
                          </span>
                        ))}
                      </span>
                    }
                  />
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-4">
        <Row label="What to do next" value={refusal.next_best_action} />
        {refusal.nearest_candidate ? (
          <>
            <div className="border-t border-line" />
            <Row
              label="Closest material"
              value={
                <span>
                  <strong className="font-semibold text-fg">{refusal.nearest_candidate.common_name}</strong>{" "}
                  <span className="num text-[10.5px] text-fg-subtle">{refusal.nearest_candidate.name}</span> —{" "}
                  {refusal.nearest_candidate.margin}. {refusal.nearest_candidate.reason}
                </span>
              }
            />
          </>
        ) : null}
        {partial ? (
          <>
            <div className="border-t border-line" />
            <Row
              label="Still computable"
              value={
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  {Object.entries(partial).map(([key, value]) => (
                    <span key={key} className="text-[12px]">
                      <span className={cn("num", value ? "text-ok" : "text-fg-subtle")}>
                        {typeof value === "boolean" ? (value ? "yes" : "no") : String(value)}
                      </span>{" "}
                      {key.replace(/_/g, " ")}
                    </span>
                  ))}
                </span>
              }
            />
          </>
        ) : null}
      </div>

      <p className="mt-4 text-[11.5px] leading-relaxed text-fg-subtle">
        Nothing was guessed and no default was substituted. This refusal is a result, not a failure — it tells
        you which measurement to go and find next.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Failure                                                                     */
/* -------------------------------------------------------------------------- */

const FAILURE_COPY: Record<RequestFailure["kind"], { title: string; lede: string }> = {
  network: {
    title: "We could not reach the calculation engine",
    lede: "The request never got an answer. Nothing was computed, and nothing was assumed.",
  },
  timeout: {
    title: "The engine took too long to answer",
    lede: "The request was sent and then given up on. Nothing was computed.",
  },
  server: {
    title: "The engine rejected the request",
    lede: "It answered, but not with a recommendation. The reply is shown below exactly as it came back.",
  },
  malformed: {
    title: "The reply could not be read",
    lede: "Something arrived, but it was not a recommendation. This is a bug on the boundary, not a bad input.",
  },
};

function FailureCard({
  failure,
  request,
  onRetry,
  loading,
}: {
  failure: RequestFailure;
  request: RecommendRequest;
  onRetry: () => void;
  loading: boolean;
}) {
  const copy = FAILURE_COPY[failure.kind];
  return (
    <div className="rounded-card border border-error/35 bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Verdict tone="error" icon={<XCircle size={13} />} label="Request failed" />
        <Badge tone="error">{failure.kind}</Badge>
      </div>

      <h2 className="mt-4 text-xl font-bold tracking-tight text-fg">{copy.title}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{copy.lede}</p>
      {failure.message === copy.title ? null : (
        <p className="mt-2 text-[12.5px] leading-relaxed text-fg">{failure.message}</p>
      )}

      {failure.detail ? (
        <pre className="num mt-3 max-h-32 overflow-auto rounded-lg border border-line bg-surface-2 p-3 text-[11px] whitespace-pre-wrap text-fg-muted">
          {failure.detail}
        </pre>
      ) : null}

      <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-4">
        <Row label="Endpoint" value={<span className="num text-[11.5px]">{`POST ${API_BASE}${RECOMMEND_PATH}`}</span>} />
        <div className="border-t border-line" />
        <Row
          label="Request sent"
          value={
            <span className="num text-[11.5px] break-words">
              moisture {request.moisture_pct ?? "—"}% · critical {request.critical_moisture_pct ?? "—"}% ·
              respiration {request.respiration_rate} cm³/kg·h · {request.desired_shelf_life_days} days
            </span>
          }
        />
        <div className="border-t border-line" />
        <Row
          label="What to check"
          value="That the API is running and reachable from this machine. The dashboard does not need it until you submit."
        />
      </div>

      <div className="mt-4">
        <Button variant="secondary" hover="press" size="sm" onClick={onRetry} loading={loading}>
          Send it again
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Idle and loading                                                            */
/* -------------------------------------------------------------------------- */

const OUTCOMES = [
  {
    tone: "ok" as const,
    icon: <CircleCheck size={13} />,
    code: "R-01",
    label: "An answer",
    body: "A requirement, a shortlist and the reasoning behind every pick.",
  },
  {
    tone: "refuse" as const,
    icon: <ShieldAlert size={13} />,
    code: "R-02",
    label: "A refusal",
    body: "Shown when a number the physics needs is missing. It names the measurement and why it matters.",
  },
  {
    tone: "error" as const,
    icon: <Ban size={13} />,
    code: "R-04",
    label: "No candidate",
    body: "Shown when nothing in the database meets the requirement, with the exact margin each one missed by.",
  },
];

function IdlePanel({ onPreset }: { onPreset: (preset: Preset) => void }) {
  return (
    <div className="rounded-card border border-dashed border-line-strong bg-surface/60 p-5 sm:p-6">
      <Tag tone="accent">Step 2 · the answer</Tag>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-fg">Nothing has been computed yet</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">
        Fill in what you know and press the button. The engine runs the mass balance, then checks every
        material in its database against the result.
      </p>

      <div className="mt-5 flex flex-col gap-2.5">
        {OUTCOMES.map((outcome) => (
          <div key={outcome.code} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5">
            <span
              className={cn(
                "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border",
                outcome.tone === "ok"
                  ? "border-ok/35 bg-ok-soft text-ok"
                  : outcome.tone === "refuse"
                    ? "border-refuse/35 bg-refuse-soft text-refuse"
                    : "border-error/35 bg-error-soft text-error",
              )}
            >
              {outcome.icon}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-2 text-[13px] font-semibold text-fg">
                <span className="num text-[11px] text-fg-subtle">{outcome.code}</span>
                {outcome.label}
              </p>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-fg-muted">{outcome.body}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-[11.5px] leading-relaxed text-fg-subtle">
        Or start from a documented case. Both are real values from the project's sources, not demonstrations.
      </p>
      <div className="mt-3 flex flex-col gap-2.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onPreset(preset)}
            className="cursor-pointer rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-line-strong hover:bg-surface-2"
          >
            <span className="flex items-center gap-2 text-[13px] font-semibold text-fg">
              <Gauge size={14} className="text-accent" />
              {preset.label}
            </span>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-fg-subtle">{preset.blurb}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LoadingPanel({ request }: { request: RecommendRequest }) {
  return (
    <div
      className="rounded-card border border-line bg-surface p-5 sm:p-6"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-[1.5px] border-accent border-t-transparent"
        />
        <span className="text-[13px] font-semibold text-fg">Working out the requirement…</span>
      </span>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">
        <span className="num">{request.commodity_name}</span> ·{" "}
        <span className="num">{request.moisture_pct ?? "—"} %</span> moisture ·{" "}
        <span className="num">{request.desired_shelf_life_days}</span> days at{" "}
        <span className="num">{request.storage_temp_c} °C</span>. Every material is being checked against the
        computed ceiling.
      </p>

      <div className="mt-5 flex flex-col gap-3">
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-surface-2" />
        <div className="h-20 animate-pulse rounded-2xl border border-line bg-surface-2" />
        <div className="h-14 animate-pulse rounded-2xl border border-line bg-surface-2" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Panel                                                                       */
/* -------------------------------------------------------------------------- */

export function RecommendationResult({
  state,
  onPreset,
  onRetry,
}: {
  state: ResultState;
  onPreset: (preset: Preset) => void;
  onRetry: () => void;
}) {
  if (state.phase === "idle") {
    return <IdlePanel onPreset={onPreset} />;
  }

  if (state.phase === "loading") {
    return <LoadingPanel request={state.request} />;
  }

  if (state.phase === "failure") {
    return <FailureCard failure={state.failure} request={state.request} onRetry={onRetry} loading={false} />;
  }

  if (state.phase === "refusal") {
    return (
      <div className="flex flex-col gap-4" aria-live="polite">
        <RefusalCard data={state.data} />
        <WarningsCard warnings={state.data.warnings} notes={state.notes} />
        {state.data.eliminated_materials.length ? (
          <EliminatedList items={state.data.eliminated_materials} />
        ) : null}
      </div>
    );
  }

  const { data, notes } = state;
  const top = data.recommendation;

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Verdict tone="ok" icon={<Activity size={13} />} label="Answer" />
        <span className="text-[11.5px] text-fg-subtle">
          For <span className="num text-fg-muted">{data.commodity}</span>
        </span>
      </div>

      {data.requirement ? (
        <RequirementCard
          requirement={data.requirement}
          totalEvaluated={data.total_evaluated}
          totalSurvived={data.total_survived}
        />
      ) : null}

      {top ? (
        <MaterialCard item={top} primary />
      ) : (
        <div className="flex items-start gap-3 rounded-card border border-error/35 bg-surface p-5">
          <span className="mt-0.5 text-error">
            <Info size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-semibold text-fg">
              The engine returned status {data.status} without a recommendation
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-fg-muted">
              This is not one of the three outcomes the dashboard knows how to draw. The raw status is shown
              above rather than being dressed up as an answer.
            </p>
          </div>
        </div>
      )}

      {data.alternatives.length ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Package size={14} className="text-fg-subtle" />
            <h3 className="text-[13px] font-semibold tracking-tight text-fg">
              {data.alternatives.length} ranked alternative{data.alternatives.length === 1 ? "" : "s"} that also
              passed
            </h3>
          </div>
          {data.alternatives.map((item) => (
            <MaterialCard key={`${item.id}-${item.rank}`} item={item} />
          ))}
        </div>
      ) : null}

      <p className="border-l-2 border-line pl-3.5 text-[12.5px] leading-relaxed text-fg-muted">
        {data.summary_reasoning}
      </p>

      {data.eliminated_materials.length ? <EliminatedList items={data.eliminated_materials} /> : null}
      <WarningsCard warnings={data.warnings} notes={notes} />
    </div>
  );
}
