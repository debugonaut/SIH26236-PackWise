"use client";

import * as React from "react";
import { Thumb } from "@/components/dashboard/thumb";

/* ---------------------------------------------------------------------------
   /dashboard/market — the market baseline, from real Indian retail packs.

   This is the answer to "why should we trust your recommendation?" Every input
   the engine reasons about is literature or physics; this page is the other
   half of the argument: 15,828 products actually sold in India, what their packs
   are actually made of, per category. When the engine says "metalised BOPP for
   180 days of biscuits" and the market's biscuit packs are plastic packets, that
   is either confirmation or the start of a good jury answer. When Milk says
   LDPE, the baseline is telling the truth.

   The showcase items are the most-scanned products per category that carry a
   front-of-pack photo (CC-BY-SA, served from Open Food Facts — attribution is
   rendered at the bottom of the page, as the licence requires).
--------------------------------------------------------------------------- */

type ShowcaseItem = {
  code: string;
  name: string;
  brand: string | null;
  image: string | null;
  materials: string[];
  shapes: string[];
  ecoGrade: string | null;
  scans: number;
};

type CategoryBaseline = {
  tag: string;
  label: string;
  group: string;
  products: number;
  withPackagingData: number;
  materials: [string, number][];
  shapes: [string, number][];
  typicalFatPct: number | null;
  items: ShowcaseItem[];
};

type Catalogue = {
  generated: string;
  attribution: string;
  sourceUrl: string;
  imageLicense: string;
  dataLicense: string;
  totals: { products: number; withImage: number; withPackagingMaterial: number };
  categories: CategoryBaseline[];
};

const prettyTag = (tag: string) =>
  tag
    .replace(/^(o-7-other-plastics|other-plastics)$/, "other plastics")
    .replace(/^ldpe-4-low-density-polyethylene$/, "LDPE (4)")
    .replace(/^pet-1-polyethylene-terephthalate$/, "PET (1)")
    .replace(/^pp-5-polypropylene$/, "PP (5)")
    .replace(/^pvc-3-polyvinyl-chloride$/, "PVC (3)")
    .replace(/-\d+-/, " (")
    .replace(/^-/, "")
    .replace(/-/g, " ");

function CategorySection({ category }: { category: CategoryBaseline }) {
  const [open, setOpen] = React.useState(false);
  const shown = open ? category.items : category.items.slice(0, 8);

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-2/60 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-sm font-semibold tracking-tight text-fg">{category.label}</h2>
          <span className="num text-[11px] text-fg-subtle">
            {category.products} products · {category.withPackagingData} with pack data
          </span>
        </div>
        {category.typicalFatPct != null && (
          <span className="text-[11px] text-fg-subtle">
            median fat <span className="num text-fg-muted">{category.typicalFatPct} g/100 g</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {category.materials.slice(0, 5).map(([material, count]) => (
          <span
            key={material}
            className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-fg-muted"
          >
            {prettyTag(material)} <span className="num text-fg-subtle">{count}</span>
          </span>
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((item) => (
          <li
            key={item.code}
            className="flex items-center gap-2.5 rounded-xl border border-line bg-surface p-2"
          >
            <Thumb src={item.image} alt={item.name} size={44} title={item.brand ?? item.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-fg" title={item.name}>
                {item.name}
              </span>
              <span className="block truncate text-[10.5px] text-fg-subtle">
                {item.brand ?? "—"}
                {item.shapes.length ? ` · ${prettyTag(item.shapes[0])}` : ""}
              </span>
              <span className="block truncate text-[10px] text-fg-subtle/80">
                {item.materials.length
                  ? item.materials.map(prettyTag).slice(0, 2).join(" + ")
                  : "pack not recorded"}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {category.items.length > 8 && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="self-start rounded-lg border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          {open ? "Show fewer" : `Show all ${category.items.length} packs`}
        </button>
      )}
    </section>
  );
}

export default function MarketPage() {
  const [catalogue, setCatalogue] = React.useState<Catalogue | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [group, setGroup] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const stored = localStorage.getItem("sih26236-theme");
    const wasDark = document.documentElement.classList.contains("dark");
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    return () => {
      const backToDark = wasDark || stored === "dark";
      document.documentElement.classList.toggle("dark", backToDark);
      document.documentElement.style.colorScheme = backToDark ? "dark" : "light";
    };
  }, []);

  React.useEffect(() => {
    fetch("/data/market/market-catalogue.json")
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)),
      )
      .then(setCatalogue)
      .catch((reason: Error) =>
        setError(`No catalogue yet (${reason.message}). Run scripts/fetch-market.mjs first.`),
      );
  }, []);

  const groups = React.useMemo(() => {
    if (!catalogue) return [];
    return [...new Set(catalogue.categories.map((category) => category.group))];
  }, [catalogue]);

  const visible = React.useMemo(() => {
    if (!catalogue) return [];
    const needle = query.trim().toLowerCase();
    return catalogue.categories.filter((category) => {
      if (group !== "all" && category.group !== group) return false;
      if (!needle) return true;
      return (
        category.label.toLowerCase().includes(needle) ||
        category.items.some(
          (item) =>
            item.name?.toLowerCase().includes(needle) ||
            item.brand?.toLowerCase().includes(needle),
        )
      );
    });
  }, [catalogue, group, query]);

  return (
    <div className="min-h-screen bg-field px-5 py-8 text-fg sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
            Market baseline · no auth · Open Food Facts
          </p>
          <h1 className="text-xl font-semibold tracking-tight">
            {catalogue
              ? `${catalogue.totals.products.toLocaleString()} Indian retail packs`
              : "Loading the market catalogue…"}
          </h1>
          <p className="max-w-3xl text-[12.5px] leading-relaxed text-fg-muted">
            What Indian food packaging is actually made of, category by category — the bar our
            recommendations stand next to. Product photographs are the real front-of-pack images,
            served by Open Food Facts and licensed CC-BY-SA; packaging facts come from the same
            records. Packaging data is user-contributed and sparse for some categories, which the
            counts below disclose rather than hide.
          </p>
          {catalogue && (
            <p className="num text-[11px] text-fg-subtle">
              {catalogue.totals.withImage.toLocaleString()} with photos ·{" "}
              {catalogue.totals.withPackagingMaterial.toLocaleString()} with recorded pack
              materials · generated {new Date(catalogue.generated).toLocaleDateString()}
            </p>
          )}
          {error && (
            <p className="rounded-lg border border-refuse/40 bg-refuse-soft px-3 py-2 text-[12px] text-refuse">
              {error}
            </p>
          )}
        </header>

        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a product or brand…"
            className="h-10 w-64 rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle/60 focus:border-accent/60 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {["all", ...groups].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setGroup(value)}
                className={
                  group === value
                    ? "rounded-full bg-accent px-3 py-1.5 text-[11px] font-semibold text-accent-fg"
                    : "rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg"
                }
              >
                {value === "all" ? "All" : value}
              </button>
            ))}
          </div>
        </div>

        {catalogue && visible.length === 0 && (
          <p className="rounded-xl border border-line bg-surface p-4 text-[12.5px] text-fg-muted">
            Nothing matches “{query}” in this slice of the catalogue.
          </p>
        )}

        <div className="flex flex-col gap-4">
          {visible.map((category) => (
            <CategorySection key={category.tag} category={category} />
          ))}
        </div>

        <footer className="border-t border-line pt-4 text-[11px] leading-relaxed text-fg-subtle">
          {catalogue?.attribution}{" "}
          <a
            href={catalogue?.sourceUrl ?? "https://world.openfoodfacts.org"}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-fg-muted underline decoration-line underline-offset-2 hover:text-fg"
          >
            Open Food Facts
          </a>{" "}
          — database {catalogue?.dataLicense ?? "ODbL 1.0"}, photos{" "}
          {catalogue?.imageLicense ?? "CC-BY-SA"}. Full per-product credits in{" "}
          <span className="font-medium">public/data/market/CREDITS.md</span>. Derived numbers are
          themselves ODbL; share adaptations alike.
        </footer>
      </div>
    </div>
  );
}
