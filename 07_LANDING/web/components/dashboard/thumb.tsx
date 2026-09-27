"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
   Thumb — a small square product photograph, or a neutral fallback when there
   is none. The default fallback shows the first letter of the item over a
   quiet surface: never an emoji, never a synthetic picture. A caller that has
   something truer to show — MaterialStack drawing a laminate's layers — passes
   it as `fallback` and gets it instead, on a missing photo and on a broken one
   alike.

   `src` may be a local file or a resolver URL (/api/image?…), which answers
   with a redirect or with 204 when it has nothing; either way the browser ends
   up at the image or fires onError, and the fallback covers the rest.
--------------------------------------------------------------------------- */

export function Thumb({
  src,
  alt,
  size = 40,
  className,
  fallback,
  title,
}: {
  src: string | null;
  alt: string;
  size?: number;
  className?: string;
  /** Shown instead of the letter tile — e.g. a material's layer stack. */
  fallback?: React.ReactNode;
  /** Attribution or a full product name, surfaced on hover. */
  title?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const letter = alt.trim().charAt(0).toUpperCase() || "?";

  // A recycled component (combobox rows, a re-ranked result) must not keep the
  // previous image's failure.
  React.useEffect(() => setFailed(false), [src]);

  return (
    <span
      aria-hidden
      title={title}
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        // Plain img: these are small pictures addressed by URL — some local,
        // some resolved by the image API — and next/image adds nothing to a box
        // whose size we already know.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        (fallback ?? (
          <span
            className="grid h-full w-full place-items-center bg-surface-3 font-semibold text-fg-subtle"
            style={{ fontSize: Math.round(size * 0.42) }}
          >
            {letter}
          </span>
        ))
      )}
    </span>
  );
}
