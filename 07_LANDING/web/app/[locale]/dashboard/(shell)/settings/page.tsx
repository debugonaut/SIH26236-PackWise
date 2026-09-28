"use client";

import * as React from "react";
import { useTheme } from "@/components/theme/theme-provider";
import { Switch } from "@/components/theme/theme-toggle";
import { API_BASE, RECOMMEND_PATH, USING_ENGINE_PROXY } from "@/lib/api";
import { CircleCheck, Database, Gauge, RefreshCw, TriangleAlert, XCircle } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   /dashboard/settings — the two things a person actually needs to control or
   diagnose: how the site looks, and whether the calculation engine is up.

   The engine panel is here rather than buried in an error message because
   "Engine problem" is the one failure this app can produce that the user can
   fix themselves, and it should be findable before it happens.
--------------------------------------------------------------------------- */

type Probe =
  | { phase: "idle" }
  | { phase: "checking" }
  | { phase: "ok"; materials: number | null }
  | { phase: "down"; reason: string };

const HEALTH_URL = `${API_BASE}/health`;

function Panel({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-2/60 p-4">
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
          {eyebrow}
        </span>
        <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [probe, setProbe] = React.useState<Probe>({ phase: "idle" });

  const check = React.useCallback(async () => {
    setProbe({ phase: "checking" });
    try {
      const response = await fetch(HEALTH_URL, { cache: "no-store" });
      if (!response.ok) {
        let reason = `HTTP ${response.status}`;
        try {
          const body = (await response.json()) as { error?: string; engine?: string };
          if (body.error) reason = `${body.error}${body.engine ? ` → ${body.engine}` : ""}`;
        } catch {
          /* not JSON; the status alone is the answer */
        }
        setProbe({ phase: "down", reason });
        return;
      }
      const body = (await response.json()) as { materials_count?: number };
      setProbe({
        phase: "ok",
        materials: typeof body.materials_count === "number" ? body.materials_count : null,
      });
    } catch (error) {
      setProbe({ phase: "down", reason: error instanceof Error ? error.message : "request failed" });
    }
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Settings</p>
        <h1 className="text-xl font-semibold tracking-tight text-fg">
          Appearance, and the state of the engine
        </h1>
      </header>

      <Panel title="Theme" eyebrow={<><Gauge size={13} strokeWidth={1.8} /> Appearance</>}>
        <Switch
          id="dark-theme"
          checked={theme === "dark"}
          onChange={(next) => setTheme(next ? "dark" : "light")}
          label="Dark theme"
        />
        {/* Disclosed rather than hidden: someone flipping this switch while
            looking at the workspace would otherwise think it was broken. */}
        <p className="text-[11.5px] leading-relaxed text-fg-subtle">
          Applies to the public site and the login page. This workspace is dark by design and does
          not follow the choice.
        </p>
      </Panel>

      <Panel
        title="Calculation engine"
        eyebrow={
          <>
            <Database size={13} strokeWidth={1.8} /> Service
          </>
        }
      >
        <dl className="flex flex-col gap-1.5 text-[12px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/60 pb-1.5">
            <dt className="text-fg-subtle">Requests go to</dt>
            <dd className="select-all tabular-nums text-fg">
              POST {API_BASE}
              {RECOMMEND_PATH}
            </dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="text-fg-subtle">Route</dt>
            <dd className="text-fg">
              {USING_ENGINE_PROXY
                ? "relayed by this app, same origin"
                : "direct from the browser to the engine origin"}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void check()}
            disabled={probe.phase === "checking"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              strokeWidth={2}
              className={probe.phase === "checking" ? "animate-spin" : undefined}
            />
            {probe.phase === "checking" ? "Checking…" : "Check engine"}
          </button>

          {probe.phase === "ok" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/40 bg-ok-soft px-2.5 py-1 text-[11.5px] font-semibold text-ok">
              <CircleCheck size={12} strokeWidth={2.2} />
              answering
              {probe.materials !== null ? ` · ${probe.materials} materials loaded` : ""}
            </span>
          ) : null}

          {probe.phase === "down" ? (
            <span className="inline-flex flex-wrap items-center gap-1.5 text-[11.5px] text-refuse">
              <XCircle size={13} strokeWidth={2} />
              not answering
              <span className="text-fg-subtle">({probe.reason})</span>
            </span>
          ) : null}
        </div>

        {probe.phase === "down" ? (
          <p className="flex items-start gap-2 rounded-xl border border-refuse/40 bg-refuse-soft p-3 text-[11.5px] leading-relaxed text-fg-muted">
            <TriangleAlert size={14} strokeWidth={1.8} className="mt-0.5 shrink-0 text-refuse" />
            <span>
              The engine is a separate process from this app. In development, run{" "}
              <code className="rounded border border-line bg-surface px-1 py-0.5">npm run backend</code>{" "}
              from the repository root and leave it running, then check again.
            </span>
          </p>
        ) : null}
      </Panel>

      <Panel
        title="Data sources"
        eyebrow={
          <>
            <Database size={13} strokeWidth={1.8} /> Provenance
          </>
        }
      >
        <ul className="flex flex-col gap-2 text-[12px] leading-relaxed text-fg-muted">
          <li>
            <span className="font-semibold text-fg">IFCT 2017</span> — the seeded commodity
            catalogue the wizard autofills from. Composition values are editable where you have
            better numbers.
          </li>
          <li>
            <span className="font-semibold text-fg">Open Food Facts</span> — the market baseline.
            Database under{" "}
            <a
              href="https://opendatacommons.org/licenses/odbl/1-0/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-2 hover:text-fg"
            >
              ODbL 1.0
            </a>
            , contents under DbCL, photographs CC-BY-SA. Derived files inherit the same terms.
          </li>
        </ul>
      </Panel>
    </div>
  );
}
