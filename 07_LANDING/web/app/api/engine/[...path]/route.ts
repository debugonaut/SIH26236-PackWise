/**
 * app/api/engine/[...path]/route.ts — a same-origin door to the FastAPI engine.
 *
 * Why this exists. The browser used to POST straight at
 * `http://127.0.0.1:8000/recommend`. That address only means anything on the
 * machine running the browser, so:
 *
 *   - on a deployment it resolved to the *visitor's* loopback interface and
 *     every recommendation request died before it left the room;
 *   - in development it was one more thing to get exactly right (the engine
 *     bound to `localhost` rather than `127.0.0.1` is enough to break it), and
 *     any mismatch surfaced as an indistinguishable "could not reach" error.
 *
 * Forwarding through the Next server instead means the browser only ever talks
 * to its own origin, and where the engine lives becomes a server-side setting.
 *
 *   ENGINE_URL   where to forward. Optional: when it is unset the proxy falls
 *                back to a committed default (see `engineBase`), so a clone
 *                and a deployment both work with no environment setup at all.
 *                Set it to point the app at a different engine.
 *
 * Failures are re-labelled on the way back so the client can tell "no answer"
 * from "bad reply" without guessing: `502 engine_unreachable` and
 * `504 engine_timeout` carry the address the proxy actually tried.
 */

import { NextResponse } from "next/server";

/** Needs the Node runtime; the edge runtime cannot reach a loopback engine. */
export const runtime = "nodejs";

/** Never cached — every request is a computation, not a resource. */
export const dynamic = "force-dynamic";

/** The hosted engine. `GET /health` on it answers `{"status":"ok"}`. */
const PUBLIC_ENGINE_URL = "https://sih26236-packwise-engine.vercel.app";

/** The engine started by `uvicorn` on a developer's machine. */
const LOCAL_ENGINE_URL = "http://127.0.0.1:8000";

/**
 * Resolves where to forward, in order of precedence:
 *
 *   1. `ENGINE_URL`, when set and non-blank — the deliberate switch.
 *   2. The hosted engine in a production build, the local one otherwise.
 *
 * Step 2 is what stops a deployment from quietly failing. A production build
 * with no configuration used to dial `127.0.0.1:8000` *inside its own sandbox*,
 * where nothing listens, so every recommendation came back as a blank
 * "could not reach the calculation engine". A working default means the app is
 * correct without anyone remembering to set an environment variable, and
 * `ENGINE_URL` stays available for pointing it somewhere else.
 *
 * Resolved per request, not at module scope: a module-level constant can be
 * inlined when the route is built, which would freeze the engine address into
 * the bundle and make an environment change a no-op until the next deploy.
 * Trailing slashes are stripped so path joins are predictable.
 */
function engineBase(): string {
  const configured = process.env.ENGINE_URL?.trim();
  const fallback = process.env.NODE_ENV === "production" ? PUBLIC_ENGINE_URL : LOCAL_ENGINE_URL;
  return (configured || fallback).replace(/\/+$/, "");
}

/** Long enough for a cold Python start, short enough to fail visibly. */
const ENGINE_TIMEOUT_MS = 25_000;

/**
 * Every answer names the engine it came from. The address is public, and when a
 * deployment ever does fail this one header turns "could not reach the engine"
 * into "it was dialling the wrong host" without needing the server logs.
 */
const ENGINE_TARGET_HEADER = "x-engine-target";

/**
 * Joins the catch-all segments onto the engine base, refusing anything that
 * could climb out of the endpoint space it is allowed to reach.
 */
function targetFor(base: string, segments: readonly string[]): string | null {
  const named = segments.filter((segment) => segment.length > 0);
  if (named.length === 0) return null;
  for (const segment of named) {
    if (segment === "." || segment === ".." || segment.includes("/") || segment.includes("\\")) {
      return null;
    }
  }
  return `${base}/${named.join("/")}`;
}

async function forward(request: Request, segments: readonly string[]): Promise<Response> {
  const base = engineBase();
  const target = targetFor(base, segments);
  if (target === null) {
    return NextResponse.json(
      { error: "unknown_engine_path", detail: "The proxy only forwards named engine paths." },
      { status: 404, headers: { [ENGINE_TARGET_HEADER]: base } },
    );
  }

  const method = request.method.toUpperCase();
  const carriesBody = method !== "GET" && method !== "HEAD";

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method,
      headers: {
        "content-type": request.headers.get("content-type") ?? "application/json; charset=utf-8",
        accept: "application/json",
      },
      body: carriesBody ? await request.text() : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(ENGINE_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut ? "engine_timeout" : "engine_unreachable",
        engine: base,
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: timedOut ? 504 : 502, headers: { [ENGINE_TARGET_HEADER]: base } },
    );
  }

  /* Passed through verbatim: the engine's status codes and its 200-with-a-
     refusal answer are both meaningful, and re-writing either would lose
     information the client depends on. */
  const body = await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json; charset=utf-8",
      "cache-control": "no-store",
      [ENGINE_TARGET_HEADER]: base,
    },
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  return forward(request, (await context.params).path);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  return forward(request, (await context.params).path);
}
