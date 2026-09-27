"use client";

import * as React from "react";
import { Thumb } from "@/components/dashboard/thumb";
import { IMAGE_MANIFEST_URL, resolverUrl } from "@/lib/image-source";

/* ---------------------------------------------------------------------------
   /dashboard/images — the image coverage bench.

   Two things to see here. The grid is every product and packaging structure the
   resolver has already photographed, drawn through the same Thumb the dashboard
   uses: a hundred-odd items and not one image file in the repository. The box
   underneath resolves a name that is in no list anywhere — type "ragi" or
   "makhana" and watch the API answer with a photo, live.

   Auth-free on purpose, like /dashboard/lab: it is a review page, not a product
   surface.
--------------------------------------------------------------------------- */

type Entry = {
  src: string;
  article?: string;
  file?: string | null;
  license?: string;
  artist?: string;
  commons?: string;
};

type Manifest = {
  generated: string;
  source: string;
  width: number;
  count: number;
  entries: Record<string, Entry>;
};

function Section({
  title,
  note,
  rows,
}: {
  title: string;
  note: string;
  rows: [string, Entry][];
}) {
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
        <p className="text-[11px] text-fg-subtle">
          {rows.length} items · {note}
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {rows.map(([key, entry]) => (
          <li
            key={key}
            className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/70 p-2"
          >
            <Thumb
              src={entry.src}
              alt={entry.article ?? key}
              size={44}
              title={`${entry.article ?? key}${entry.license ? ` — ${entry.license}` : ""}`}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-fg">
                {key.replace(/^(commodity|material):/, "")}
              </span>
              <span className="block truncate text-[10.5px] text-fg-subtle">
                {entry.article ?? "—"}
              </span>
              <span className="block truncate text-[10px] text-fg-subtle/80">
                {entry.license ?? "licence not recorded"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Resolution = {
  resolved: boolean;
  from: "manifest" | "search" | null;
  src: string | null;
  article: string | null;
  matched: string | null;
  license: string | null;
  px: number | null;
};

export default function ImageBenchPage() {
  const [manifest, setManifest] = React.useState<Manifest | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [probe, setProbe] = React.useState("makhana fox nuts");
  const [asked, setAsked] = React.useState("");
  const [resolution, setResolution] = React.useState<Resolution | null>(null);

  // Ask the endpoint in json mode too, so the match itself can be inspected:
  // a name that resolves is only useful if it resolved to the right thing.
  React.useEffect(() => {
    if (!asked) return;
    let current = true;
    fetch(`/api/image?q=${encodeURIComponent(asked)}&w=224&format=json`)
      .then((response) => response.json())
      .then((body: Resolution) => current && setResolution(body))
      .catch(() => current && setResolution(null));
    return () => {
      current = false;
    };
  }, [asked]);

  React.useEffect(() => {
    // Force dark for review; the dashboard shell is dark anyway.
    const wasDark = document.documentElement.classList.contains("dark");
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    return () => {
      document.documentElement.classList.toggle("dark", wasDark);
      document.documentElement.style.colorScheme = wasDark ? "dark" : "light";
    };
  }, []);

  React.useEffect(() => {
    fetch(IMAGE_MANIFEST_URL)
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)),
      )
      .then(setManifest)
      .catch((reason: Error) =>
        setError(
          `No manifest yet (${reason.message}). Generate it with: node scripts/resolve-images.mjs`,
        ),
      );
  }, []);

  const rows = React.useMemo(() => Object.entries(manifest?.entries ?? {}), [manifest]);
  const commodities = rows.filter(([key]) => key.startsWith("commodity:"));
  const materials = rows.filter(([key]) => key.startsWith("material:"));

  return (
    <div className="min-h-screen bg-field px-5 py-8 text-fg sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-7">
        <header className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Image bench · no auth · resolver API
          </p>
          <h1 className="text-xl font-semibold tracking-tight">
            {manifest ? `${manifest.count} products, 0 image files` : "Loading the manifest…"}
          </h1>
          <p className="max-w-2xl text-[12.5px] leading-relaxed text-fg-muted">
            Every tile below is a photograph the app does not store. Names are resolved to
            image URLs in batches by <span className="font-medium">scripts/resolve-images.mjs</span>{" "}
            and served by <span className="font-medium">/api/image</span>, which also searches
            Wikipedia for names nobody has resolved yet. Add a line to{" "}
            <span className="font-medium">scripts/image-queries.json</span>, re-run the
            resolver, and the new food appears here — no download, no commit of bytes.
          </p>
          {manifest && (
            <p className="text-[11px] text-fg-subtle">
              generated {new Date(manifest.generated).toLocaleString()} · {manifest.source}
            </p>
          )}
          {error && (
            <p className="rounded-lg border border-refuse/40 bg-refuse-soft px-3 py-2 text-[12px] text-refuse">
              {error}
            </p>
          )}
        </header>

        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold tracking-tight">Resolve a name that is on no list</h2>
          <p className="mt-1 text-[11.5px] text-fg-subtle">
            This calls the same endpoint the dashboard uses. A miss keeps the letter tile.
          </p>
          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setAsked(probe.trim());
            }}
          >
            <input
              value={probe}
              onChange={(event) => setProbe(event.target.value)}
              placeholder="e.g. ragi, makhana, retort pouch"
              className="h-10 w-64 rounded-lg border border-line bg-surface-2 px-3 text-sm text-fg placeholder:text-fg-subtle/60 focus:border-accent/60 focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 rounded-lg border border-line bg-surface-2 px-3 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              Resolve
            </button>
          </form>
          {asked && (
            <div className="mt-3 flex items-start gap-3">
              <Thumb
                src={resolverUrl({ query: asked, size: 56 })}
                alt={asked}
                size={56}
                title={`/api/image?q=${asked}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium text-fg">{asked}</span>
                <span className="block text-[11px] text-fg-muted">
                  {resolution?.resolved
                    ? `matched on ${resolution.from === "manifest" ? "the manifest" : "a live search"}: ${resolution.matched}${resolution.license ? ` · ${resolution.license}` : ""}${resolution.px ? ` · ${resolution.px}px` : ""}`
                    : resolution
                      ? "nothing matched — the tile stays a letter, and the fix is a line in scripts/image-queries.json"
                      : "asking…"}
                </span>
                <code className="num block truncate text-[10.5px] text-fg-subtle">
                  /api/image?q={encodeURIComponent(asked)}&amp;w=224
                </code>
              </span>
            </div>
          )}
        </section>

        <Section
          title="Food products"
          note="resolved from Wikipedia article lead photos"
          rows={commodities}
        />
        <Section
          title="Packaging materials and structures"
          note="photos where a photo means something; structures are drawn as layer stacks"
          rows={materials}
        />

        <footer className="border-t border-line pt-4 text-[11px] leading-relaxed text-fg-subtle">
          Photos stay on Wikimedia's servers: the app links to them and records the licence of
          each file in <span className="font-medium">public/data/IMAGE-CREDITS.md</span>. Materials
          whose names describe a laminate rather than an object are drawn by{" "}
          <span className="font-medium">MaterialStack</span> from their layers instead of being
          given a stand-in photograph.
        </footer>
      </div>
    </div>
  );
}
