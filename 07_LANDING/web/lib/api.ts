/**
 * lib/api.ts — the typed boundary between the dashboard and the engine's
 * `POST /recommend` endpoint.
 *
 * Three rules from the project's own documents shape this file:
 *
 *   1. `/recommend` returns HTTP 200 with a `status` and a populated `refusal`
 *      for an insufficient-input answer (API_CONTRACT.md §5). A refusal is a
 *      successful answer, so it is a *result*, not an error, all the way
 *      through the client.
 *   2. Units travel in their own field and are never encoded in the key. This
 *      module never parses a unit out of a string and never re-rounds a number;
 *      `prettyUnit` only changes how a unit is *drawn*.
 *   3. Anything the engine hands back is untrusted until it has been checked, so
 *      a malformed body becomes a typed `RequestFailure` the UI can show
 *      instead of a render crash.
 */

/* -------------------------------------------------------------------------- */
/* Endpoint                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Where the browser sends the request. Two modes:
 *
 *   - **Same-origin proxy (default).** The browser POSTs to this app's own
 *     `/api/engine/recommend`; `app/api/engine/[...path]/route.ts` forwards it
 *     to the engine server-side. The browser never has to resolve a backend
 *     host, so an unset engine address cannot break a deployment and there is
 *     no cross-origin preflight left to fail.
 *   - **Direct (opt-in).** Setting `NEXT_PUBLIC_API_BASE_URL` bypasses the
 *     proxy and talks to that origin from the browser. Only useful when the
 *     engine sends permissive CORS headers of its own.
 */
const PROXY_BASE = "/api/engine";

const RAW_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || PROXY_BASE;

/** Trailing slashes are stripped so path joins are predictable. */
export const API_BASE = RAW_BASE.replace(/\/+$/, "");

export const RECOMMEND_PATH = "/recommend";

export const RECOMMEND_URL = `${API_BASE}${RECOMMEND_PATH}`;

/** True while requests are relayed by this app rather than sent cross-origin. */
export const USING_ENGINE_PROXY = API_BASE === PROXY_BASE;

/* -------------------------------------------------------------------------- */
/* Request                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Flat request shape. The engine also accepts the nested API_CONTRACT.md
 * envelope; the flat form is used here because the dashboard collects exactly
 * these values and nothing more.
 */
export type RecommendRequest = {
  commodity_name: string;
  moisture_pct: number | null;
  critical_moisture_pct: number | null;
  fat_oil_pct: number;
  ph: number;
  respiration_rate: number;
  desired_shelf_life_days: number;
  storage_temp_c: number;
  relative_humidity_pct: number;
  storage_type: "ambient" | "chilled" | "frozen";
  transport_duration_hrs: number;
  package_mass_g: number;
  package_area_m2: number;
  package_volume_cm3: number;
  prioritise?: "barrier" | "cost" | "sustainability";
  allow_perforation?: boolean;
};

/* -------------------------------------------------------------------------- */
/* Response                                                                    */
/* -------------------------------------------------------------------------- */

export type RequirementValue = {
  value: number;
  unit: string;
  direction?: string;
};

export type RequirementSummary = {
  binding_constraint: string;
  wvtr_required: RequirementValue;
  otr_required: RequirementValue;
  map_gas_composition: Record<string, number> | null;
  conditions: {
    storage_temp_c: number;
    relative_humidity_pct: number;
    storage_type: string;
    transport_duration_hrs: number;
  };
  derivation_notes: string[];
};

export type MaterialItem = {
  id: number;
  name: string;
  common_name: string;
  example_products: string;
  otr_range: string;
  wvtr_range: string;
  thickness_range_microns: string;
  cost_per_sqm_inr_approx: number;
  sustainability_tag: string;
  fat_resistance: string;
  confidence_grade: string;
  source_citation: string;
  rank: number;
  match_score: number;
  estimated_shelf_life_days: number;
  reasoning: string;
};

export type EliminatedItem = {
  id: number;
  name: string;
  common_name: string;
  failed_constraint: string;
  required_value: string;
  actual_value: string;
  margin: string;
  reason: string;
};

export type RefusalMissingItem = {
  parameter: string;
  why_needed: string;
  how_to_supply: string;
  would_unblock: string[];
};

export type NearestCandidate = {
  name: string;
  common_name: string;
  failed_constraint: string;
  margin: string;
  reason: string;
};

export type RefusalPayload = {
  missing: RefusalMissingItem[];
  reason: string;
  next_best_action: string;
  partial_results: Record<string, unknown> | null;
  nearest_candidate: NearestCandidate | null;
};

/** The outcome codes from ERROR_AND_REFUSAL_SPEC.md that this endpoint emits. */
export type RecommendStatus =
  | "R-01_OK"
  | "R-02_MISSING_PRODUCT_PARAMETER"
  | "R-04_NO_CANDIDATE_MEETS_REQUIREMENT"
  | (string & {});

export type RecommendResponse = {
  status: RecommendStatus;
  commodity: string;
  requirement: RequirementSummary | null;
  recommendation: MaterialItem | null;
  alternatives: MaterialItem[];
  eliminated_materials: EliminatedItem[];
  total_evaluated: number;
  total_survived: number;
  summary_reasoning: string;
  refusal: RefusalPayload | null;
  warnings: string[];
};

/* -------------------------------------------------------------------------- */
/* Failure                                                                     */
/* -------------------------------------------------------------------------- */

export type FailureKind = "network" | "timeout" | "server" | "malformed";

export class RequestFailure extends Error {
  readonly kind: FailureKind;
  /** Raw text or parser message, for the "what came back" line in the UI. */
  readonly detail: string | null;
  /** HTTP status when there was a response at all. */
  readonly statusCode: number | null;

  constructor(
    kind: FailureKind,
    message: string,
    detail: string | null = null,
    statusCode: number | null = null,
  ) {
    super(message);
    this.name = "RequestFailure";
    this.kind = kind;
    this.detail = detail;
    this.statusCode = statusCode;
  }
}

const MAX_DETAIL = 320;

function clip(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > MAX_DETAIL ? `${clean.slice(0, MAX_DETAIL)}…` : clean;
}

/**
 * Reads the proxy's own failure envelope. The proxy answers
 * `502 engine_unreachable` / `504 engine_timeout` when *it* could not get an
 * answer from the engine, and that body is the only thing distinguishing a
 * dead engine from an engine that replied badly — both are non-2xx responses
 * by the time the browser sees them.
 */
function proxiedFailure(body: string): { kind: FailureKind; detail: string | null } | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  const kind: FailureKind | null =
    parsed.error === "engine_unreachable"
      ? "network"
      : parsed.error === "engine_timeout"
        ? "timeout"
        : null;
  if (kind === null) return null;

  const engine = typeof parsed.engine === "string" ? parsed.engine : "the engine";
  const reason = typeof parsed.detail === "string" ? parsed.detail : "";
  return { kind, detail: clip(`relayed to ${engine}${reason ? ` (${reason})` : ""}`) };
}

/* -------------------------------------------------------------------------- */
/* Narrowing helpers — small, blunt and total                                  */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function strArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function recordOfNumbers(value: unknown): Record<string, number> | null {
  if (!isRecord(value)) return null;
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value)) {
    if (typeof raw === "number" && Number.isFinite(raw)) out[key] = raw;
  }
  return Object.keys(out).length ? out : null;
}

function requirementValue(value: unknown): RequirementValue {
  const row = isRecord(value) ? value : {};
  return {
    value: num(row.value),
    unit: str(row.unit),
    direction: typeof row.direction === "string" ? row.direction : undefined,
  };
}

function material(value: unknown): MaterialItem {
  const row = isRecord(value) ? value : {};
  return {
    id: num(row.id),
    name: str(row.name, "Unnamed material"),
    common_name: str(row.common_name, str(row.name, "Unnamed material")),
    example_products: str(row.example_products),
    otr_range: str(row.otr_range),
    wvtr_range: str(row.wvtr_range),
    thickness_range_microns: str(row.thickness_range_microns),
    cost_per_sqm_inr_approx: num(row.cost_per_sqm_inr_approx),
    sustainability_tag: str(row.sustainability_tag),
    fat_resistance: str(row.fat_resistance),
    confidence_grade: str(row.confidence_grade),
    source_citation: str(row.source_citation),
    rank: num(row.rank),
    match_score: num(row.match_score),
    estimated_shelf_life_days: num(row.estimated_shelf_life_days),
    reasoning: str(row.reasoning),
  };
}

function elimination(value: unknown): EliminatedItem {
  const row = isRecord(value) ? value : {};
  return {
    id: num(row.id),
    name: str(row.name, "Unnamed material"),
    common_name: str(row.common_name),
    failed_constraint: str(row.failed_constraint),
    required_value: str(row.required_value),
    actual_value: str(row.actual_value),
    margin: str(row.margin),
    reason: str(row.reason),
  };
}

function requirement(value: unknown): RequirementSummary | null {
  if (!isRecord(value)) return null;
  const conditions = isRecord(value.conditions) ? value.conditions : {};
  return {
    binding_constraint: str(value.binding_constraint),
    wvtr_required: requirementValue(value.wvtr_required),
    otr_required: requirementValue(value.otr_required),
    map_gas_composition: recordOfNumbers(value.map_gas_composition),
    conditions: {
      storage_temp_c: num(conditions.storage_temp_c),
      relative_humidity_pct: num(conditions.relative_humidity_pct),
      storage_type: str(conditions.storage_type),
      transport_duration_hrs: num(conditions.transport_duration_hrs),
    },
    derivation_notes: strArray(value.derivation_notes),
  };
}

function refusal(value: unknown): RefusalPayload | null {
  if (!isRecord(value)) return null;
  const missing = Array.isArray(value.missing)
    ? value.missing.filter(isRecord).map((row) => ({
        parameter: str(row.parameter, "unknown_parameter"),
        why_needed: str(row.why_needed),
        how_to_supply: str(row.how_to_supply),
        would_unblock: strArray(row.would_unblock),
      }))
    : [];

  const nearestRaw = value.nearest_candidate;
  const nearest: NearestCandidate | null = isRecord(nearestRaw)
    ? {
        name: str(nearestRaw.name),
        common_name: str(nearestRaw.common_name),
        failed_constraint: str(nearestRaw.failed_constraint),
        margin: str(nearestRaw.margin),
        reason: str(nearestRaw.reason),
      }
    : null;

  return {
    missing,
    reason: str(value.reason),
    next_best_action: str(value.next_best_action),
    partial_results: isRecord(value.partial_results) ? value.partial_results : null,
    nearest_candidate: nearest,
  };
}

/**
 * Structural check. Throws `RequestFailure("malformed")` only when the body
 * cannot be read as a recommendation envelope at all — an answer missing an
 * optional field is still an answer.
 */
export function parseRecommendResponse(raw: unknown): RecommendResponse {
  if (!isRecord(raw)) {
    throw new RequestFailure(
      "malformed",
      "The engine replied with something that is not a recommendation object.",
      JSON.stringify(raw).slice(0, MAX_DETAIL),
    );
  }

  const status = str(raw.status);
  if (!status) {
    throw new RequestFailure(
      "malformed",
      "The engine's reply carried no status code, so the outcome is unknown.",
      clip(JSON.stringify(raw)),
    );
  }

  const requirementRaw = raw.requirement;
  if (requirementRaw !== null && requirementRaw !== undefined && !isRecord(requirementRaw)) {
    throw new RequestFailure(
      "malformed",
      "The engine's requirement block was not an object.",
      clip(JSON.stringify(requirementRaw)),
    );
  }

  const recommendationRaw = raw.recommendation;
  if (recommendationRaw !== null && recommendationRaw !== undefined && !isRecord(recommendationRaw)) {
    throw new RequestFailure(
      "malformed",
      "The engine's recommendation block was not an object.",
      clip(JSON.stringify(recommendationRaw)),
    );
  }

  return {
    status,
    commodity: str(raw.commodity, "Unnamed product"),
    requirement: requirement(requirementRaw),
    recommendation: isRecord(recommendationRaw) ? material(recommendationRaw) : null,
    alternatives: Array.isArray(raw.alternatives) ? raw.alternatives.filter(isRecord).map(material) : [],
    eliminated_materials: Array.isArray(raw.eliminated_materials)
      ? raw.eliminated_materials.filter(isRecord).map(elimination)
      : [],
    total_evaluated: num(raw.total_evaluated),
    total_survived: num(raw.total_survived),
    summary_reasoning: str(raw.summary_reasoning),
    refusal: refusal(raw.refusal),
    warnings: strArray(raw.warnings),
  };
}

/* -------------------------------------------------------------------------- */
/* Transport                                                                   */
/* -------------------------------------------------------------------------- */

export const DEFAULT_TIMEOUT_MS = 20_000;

/** True when the outcome should be shown as a refusal rather than an answer. */
export function isRefusal(data: RecommendResponse): boolean {
  return data.status !== "R-01_OK" || data.refusal !== null;
}

export async function requestRecommendation(
  payload: RecommendRequest,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<RecommendResponse> {
  const { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("Timeout", "TimeoutError")), timeoutMs);
  const onExternalAbort = () => controller.abort(signal?.reason);
  signal?.addEventListener("abort", onExternalAbort, { once: true });

  let response: Response;
  try {
    response = await fetch(RECOMMEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) {
      throw new RequestFailure(
        "timeout",
        `The engine did not answer within ${Math.round(timeoutMs / 1000)} seconds.`,
      );
    }
    throw new RequestFailure(
      "network",
      "We could not reach the calculation engine.",
      error instanceof Error ? error.message : String(error),
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  if (!response.ok) {
    let detail: string | null = null;
    try {
      detail = clip(await response.text());
    } catch {
      detail = null;
    }

    /* Only the proxy speaks this envelope, so only trust it when the request
       actually went through the proxy. */
    const relayed = USING_ENGINE_PROXY && detail !== null ? proxiedFailure(detail) : null;
    if (relayed !== null) {
      throw new RequestFailure(
        relayed.kind,
        relayed.kind === "timeout"
          ? "The engine did not answer in time."
          : "We could not reach the calculation engine.",
        relayed.detail,
        response.status,
      );
    }

    throw new RequestFailure(
      "server",
      `The engine answered with HTTP ${response.status} instead of a recommendation.`,
      detail,
      response.status,
    );
  }

  let raw: unknown;
  try {
    raw = await response.json();
  } catch (error) {
    throw new RequestFailure(
      "malformed",
      "The engine's reply was not readable as JSON.",
      error instanceof Error ? error.message : String(error),
      response.status,
    );
  }

  return parseRecommendResponse(raw);
}

/* -------------------------------------------------------------------------- */
/* Presentation-only helpers                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Draws a unit in the typography the rest of the site uses. The numeric value
 * beside it is passed through untouched: the engine's rounding is authoritative
 * (API_CONTRACT.md §6).
 */
export function prettyUnit(unit: string): string {
  return unit
    .replace(/\(m2\.day\)/g, "(m²·day)")
    .replace(/\bm2\b/g, "m²")
    .replace(/\bcm3\b/g, "cm³")
    .replace(/\bcc\b/g, "cm³")
    .replace(/\bum\b/g, "µm");
}

/** `0.51` stays `0.51`; `20.0` becomes `20`. Trailing zeros are noise in prose. */
export function plainNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return String(Number(value.toFixed(6)));
}
