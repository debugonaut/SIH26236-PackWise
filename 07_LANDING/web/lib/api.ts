/* ---------------------------------------------------------------------------
   Client for the computing half's engine (backend/main.py, FastAPI).

   The base URL is the only environment dependency; everything else is the
   API contract's request shape. When the engine is unreachable the caller
   receives { ok: false } and the UI degrades to showing the request payload —
   the demo still works offline, it just cannot compute.
--------------------------------------------------------------------------- */

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type MaterialItem = {
  id: number;
  name: string;
  common_name: string;
  example_products: string;
  otr_min: number;
  otr_max: number;
  otr_unit: string;
  wvtr_min: number;
  wvtr_max: number;
  wvtr_unit: string;
  thickness_min_microns: number;
  thickness_max_microns: number;
  cost_per_sqm_inr_approx: number;
  sustainability_tag: string;
  fat_resistance: string;
  confidence_grade: string;
  source_citation: string;
  rank: number;
  suitability: string;
  match_score: number;
  suitability_reason: string;
};

export type RecommendResponse = {
  status: string;
  recommendations: MaterialItem[];
  total_evaluated: number;
  binding_constraints: string[];
  inputs_received: Record<string, unknown>;
};

export async function runRecommendation(
  request: unknown,
  signal?: AbortSignal,
): Promise<{ ok: true; data: RecommendResponse } | { ok: false; error: string }> {
  try {
    const response = await fetch(`${API_BASE}/api/v1/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(request),
      signal,
    });
    if (!response.ok) {
      return { ok: false, error: `engine returned HTTP ${response.status}` };
    }
    const data = (await response.json()) as RecommendResponse;
    return { ok: true, data };
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "cancelled"
        : "engine unreachable — is the FastAPI backend running?";
    return { ok: false, error: message };
  }
}
