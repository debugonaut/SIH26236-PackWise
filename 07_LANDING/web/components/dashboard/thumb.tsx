"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
   Thumb — a small square product photograph, or a neutral typographic tile
   when no image exists for the item. The fallback shows the first letter of
   the item over a quiet surface: never an emoji, never a synthetic picture.
--------------------------------------------------------------------------- */

export function Thumb({
  src,
  alt,
  size = 40,
  className,
}: {
  src: string | null;
  alt: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const letter = alt.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        // Plain img: the files are tiny local thumbnails with known dimensions;
        // next/image adds nothing for a case the build already sizes correctly.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          className="grid h-full w-full place-items-center bg-surface-3 font-semibold text-fg-subtle"
          style={{ fontSize: Math.round(size * 0.42) }}
        >
          {letter}
        </span>
      )}
    </span>
  );
}
