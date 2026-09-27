import manifest from "@/public/data/image-manifest.json";

/* ---------------------------------------------------------------------------
   /api/image — the one place that knows where a product photo lives.

   GET /api/image?k=commodity:OKRA&q=Okra&w=144

   Answer order:
     1. the generated manifest (public/data/image-manifest.json), by exact key
        or by material name slug — an instant, offline, attributed hit;
     2. a live Wikipedia search for `q` — so a food nobody has resolved yet
        still gets a photo the first time it is shown.

   The response is a redirect to Wikimedia, not bytes: we are not a mirror, the
   file is never copied into this repo, and the browser caches it. Only hosts we
   asked for are ever allowed as a redirect target, so the endpoint cannot be
   turned into an open proxy; anything unresolved is a 204 and Thumb falls back
   to its letter tile.

   Why this exists at all: the catalogue is meant to grow to hundreds or
   thousands of foods and packaging structures. Downloading one file per item
   does not scale — this does, and scripts/resolve-images.mjs keeps the fast
   path populated in batches without a single download.
--------------------------------------------------------------------------- */

const WIKI_API = "https://en.wikipedia.org/w/api.php";
const USER_AGENT =
  "PackWise-SIH26236/0.1 (https://github.com/Nupoor-Deshpande01/SIH26236; SIH prototype)";

/** Redirect targets are restricted to Wikimedia's image hosts. */
const ALLOWED_HOSTS = new Set([
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "commons.wikimedia.org",
]);

type ManifestEntry = {
  src: string;
  /** Pixel width the API issued for this thumbnail. */
  px?: number | null;
  article?: string;
  file?: string | null;
  license?: string;
  artist?: string;
  commons?: string;
};

const ENTRIES = (manifest as { entries: Record<string, ManifestEntry> }).entries;

const WIDTH_STEPS = [128, 160, 192, 256, 320, 384, 512];
const PHOTO_EXT = /\.(jpe?g|png|webp)$/i;

const snapWidth = (asked: number) =>
  Number.isFinite(asked) && asked > 0
    ? (WIDTH_STEPS.find((step) => step >= asked) ?? WIDTH_STEPS[WIDTH_STEPS.length - 1])
    : 256;

/** Wikimedia's name for a material, e.g. "PET / Foil Laminate" → pet-foil-laminate. */
const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Only ever hand back an https URL on an image host we asked for.
 *
 * The width is not rewritten in here. Wikimedia answers 400 for a thumbnail
 * width it did not itself issue, so a stored URL is served exactly as it came;
 * to get a different size we ask for it (`w`, sent as `pithumbsize`) while
 * resolving, never by editing the path.
 */
function safeSource(source: string | null | undefined): string | null {
  if (!source) return null;
  try {
    const url = new URL(source);
    if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname)) return null;
    url.search = ""; // the utm_* the API appends is tracking, not part of the image
    return url.toString();
  } catch {
    return null;
  }
}

/** Live lookup for a name the manifest does not hold. Cached for a month. */
async function searchWikipedia(
  query: string,
  width: number,
): Promise<{ src: string; article: string } | null> {
  const url = new URL(WIKI_API);
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "3",
    gsrnamespace: "0",
    prop: "pageimages",
    piprop: "thumbnail|name",
    pithumbsize: String(width),
  }).toString();

  const response = await fetch(url, {
    headers: { "user-agent": USER_AGENT, accept: "application/json" },
    // Resolve a given name once per deployment, not once per visitor.
    next: { revalidate: 2_592_000 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return null;

  const body = (await response.json()) as {
    query?: {
      pages?: {
        index?: number;
        title: string;
        pageimage?: string;
        thumbnail?: { source?: string };
      }[];
    };
  };

  const page = (body.query?.pages ?? [])
    .filter(
      (candidate) =>
        candidate.thumbnail?.source && PHOTO_EXT.test(candidate.pageimage ?? ""),
    )
    .sort((a, b) => (a.index ?? 9) - (b.index ?? 9))[0];

  return page?.thumbnail?.source
    ? { src: page.thumbnail.source, article: page.title }
    : null;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const key = (params.get("k") ?? "").trim().slice(0, 160);
  const query = (params.get("q") ?? "").trim().slice(0, 160);
  const width = snapWidth(Number(params.get("w")));

  const known =
    (key ? ENTRIES[key] : undefined) ??
    (query ? ENTRIES[`material:${slug(query)}`] : undefined) ??
    null;

  let source = safeSource(known?.src);
  let from: "manifest" | "search" | null = source ? "manifest" : null;
  let article = known?.article ?? null;
  let matched = source ? key || `material:${slug(query)}` : "";

  if (!source && query) {
    const live = await searchWikipedia(query, width);
    source = safeSource(live?.src);
    if (source) {
      from = "search";
      article = live?.article ?? null;
      matched = article ?? "search";
    }
  }

  // `format=json` answers what the resolution actually was, so a lookup can be
  // checked — including the honest failures, and the matches that are wrong.
  if (params.get("format") === "json") {
    return Response.json(
      {
        resolved: Boolean(source),
        from,
        src: source,
        article,
        matched: matched || null,
        license: known?.license ?? null,
        artist: known?.artist ?? null,
        px: known?.px ?? null,
      },
      { headers: { "cache-control": "no-store" } },
    );
  }

  if (!source) {
    // Nothing to show: Thumb keeps its typographic tile. Short cache, so a
    // name that gets resolved later is not remembered as missing for long.
    return new Response(null, {
      status: 204,
      headers: { "cache-control": "public, max-age=600" },
    });
  }

  return new Response(null, {
    status: known ? 308 : 302,
    headers: {
      location: source,
      "cache-control": `public, max-age=${known ? 604800 : 86400}`,
      "x-image-key": matched || "unresolved",
    },
  });
}
