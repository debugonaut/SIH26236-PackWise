/**
 * lib/image-source.ts — where a product photograph comes from.
 *
 * Three tiers, cheapest first:
 *
 *   1. a curated local file in public/images (the seeded catalogue: 44 foods and
 *      10 materials, each verified by eye and credited in CREDITS.md);
 *   2. the resolver API at /api/image, which answers from the generated
 *      manifest (public/data/image-manifest.json) — a URL, not a download;
 *   3. for a name nobody has resolved yet, the same endpoint searches
 *      Wikipedia live and answers with the article's lead photo.
 *
 * The point of tiers 2 and 3 is scale. A catalogue of thousands of foods and
 * packaging structures cannot ship thousands of files, and a human cannot keep
 * downloading them; it can hold a few hundred kilobytes of JSON that the
 * resolver script generates in batches, and it can resolve a brand-new name the
 * moment it is typed. When all three tiers miss, Thumb draws its letter tile —
 * never a guess.
 *
 * Nothing here runs at build time; the manifest is public data, so the callers
 * pass keys and the endpoint does the looking up.
 */

import { commodityImage, materialImage } from "@/lib/images";

/** The generated manifest, served as a static asset (also used by the gallery). */
export const IMAGE_MANIFEST_URL = "/data/image-manifest.json";

const RESOLVER_URL = "/api/image";

/** Ask for about 4x the CSS box so the tile stays sharp on a retina screen. */
export function resolverWidth(size: number): number {
  return Math.min(512, Math.max(128, Math.round(size * 4)));
}

/**
 * Build a resolver URL. `key` is an exact manifest key (`commodity:OKRA`); `q`
 * is a plain name the endpoint may have to search for. Passing both is the
 * useful case: the key is instant when it is known, and the name rescues it
 * when the key is not.
 */
export function resolverUrl({
  key,
  query,
  size,
}: {
  key?: string | null;
  query?: string | null;
  size: number;
}): string {
  const params = new URLSearchParams({ w: String(resolverWidth(size)) });
  if (key) params.set("k", key);
  if (query) params.set("q", query);
  return `${RESOLVER_URL}?${params.toString()}`;
}

/** Local curated photo, else a resolver URL, else null (no name to search). */
export function commodityImageSrc(
  id: string | null | undefined,
  name: string,
  size: number,
): string | null {
  const local = commodityImage(id);
  if (local) return local;
  if (!id && !name) return null;
  return resolverUrl({ key: id ? `commodity:${id}` : null, query: name, size });
}

/** Local curated photo, else a resolver URL that searches the material's name. */
export function materialImageSrc(name: string, size: number): string {
  return materialImage(name) ?? resolverUrl({ query: name, size });
}
