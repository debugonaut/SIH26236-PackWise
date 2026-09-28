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
 *   ENGINE_URL   where to forward. Defaults to the local dev engine; set it in
 *                the deployment environment to point at a hosted one.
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

/**
 * Read per request, not at module scope: a module-level constant can be
 * inlined when the route is built, which would freeze the engine address into
 * the bundle and make an environment change a no-op until the next deploy.
 * Trailing slashes are stripped so path joins are predictable.
 */
function engineBase(): string {
  return (process.env.ENGINE_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");
}

/** Long enough for a cold Python start, short enough to fail visibly. */
const ENGINE_TIMEOUT_MS = 25_000;

/**
 * Joins the catch-all segments onto the engine base, refusing anything that
 * could climb out of the endpoint space it is allowed to reach.
 */
function targetFor(segments: readonly string[]): string | null {
  const named = segments.filter((segment) => segment.length > 0);
  if (named.length === 0) return null;
  for (const segment of named) {
    if (segment === "." || segment === ".." || segment.includes("/") || segment.includes("\\")) {
      return null;
    }
  }
  return `${engineBase()}/${named.join("/")}`;
}

async function forward(request: Request, segments: readonly string[]): Promise<Response> {
  const target = targetFor(segments);
  if (target === null) {
    return NextResponse.json(
      { error: "unknown_engine_path", detail: "The proxy only forwards named engine paths." },
      { status: 404 },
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
        engine: engineBase(),
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: timedOut ? 504 : 502 },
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
