import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The reference's signature micro-label: small uppercase mono inside red
 * brackets. It carries section eyebrows and the floating annotations over the
 * hero without ever competing with the content.
 *
 * `plate` is for the labels that float over the hero photograph: the plate the
 * photograph multiplies against is a light cream in both themes, so a label on
 * it has to be dark ink or it disappears in the dark theme.
 */
export function Tag({
  children,
  className,
  tone = "muted",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "muted" | "fg" | "accent" | "plate";
}) {
  const text =
    tone === "fg"
      ? "text-fg"
      : tone === "accent"
        ? "text-accent"
        : tone === "plate"
          ? "text-plate-ink"
          : "text-fg-muted";
  // On the plate the bracket is the deeper red in both themes: the bright accent
  // is tuned for a dark page and washes out against cream.
  const bracket = tone === "plate" ? "text-accent-deep" : "text-accent";

  return (
    <span className={cn("tag inline-flex items-baseline whitespace-nowrap", className)}>
      <span aria-hidden className={bracket}>
        (
      </span>
      <span className={cn("px-[0.4em]", text)}>{children}</span>
      <span aria-hidden className={bracket}>
        )
      </span>
    </span>
  );
}
