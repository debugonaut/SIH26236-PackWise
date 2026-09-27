"use client";

import * as React from "react";

/* ---------------------------------------------------------------------------
   MaterialStack — the packaging equivalent of a product photo.

   A film or a laminate does not look like anything: a photograph of a generic
   pouch is a picture of a pouch, not of "PVC / Al foil laminate, 90 microns".
   Worse, it would be the same picture for a thousand different structures. So
   for a material that has no photo we draw what actually distinguishes it —
   its layers, read off its technical name, which is the one piece of structure
   the engine hands us.

   Nothing is invented: a layer appears only when the name says so, with the
   order taken from the name, and the colours are the material families
   themselves (PET, LDPE, EVOH, foil, paper …). A name with no recognisable
   family draws nothing and the caller falls back to Thumb's letter tile.
--------------------------------------------------------------------------- */

type Family = {
  /** How the family is recognised inside a material's technical name. */
  match: RegExp;
  label: string;
  color: string;
};

/**
 * Layer order here does not matter: families are collected by where they appear
 * in the name, so "PVC / Al foil laminate" stacks PVC then foil.
 * The colours encode the material, not the theme, so they stay legible on both
 * the light and the dark surface.
 */
const FAMILIES: Family[] = [
  { match: /\bPET\b|polyester|\bAPET\b|\bRPET\b/i, label: "PET", color: "#6ea8d8" },
  { match: /\bLDPE\b/i, label: "LDPE", color: "#9ecb6a" },
  { match: /\bHDPE\b/i, label: "HDPE", color: "#7fb84f" },
  { match: /\bBOPP\b|\bCPP\b/i, label: "BOPP", color: "#d8b45c" },
  { match: /\bPP\b|polypropylene/i, label: "PP", color: "#c9ab55" },
  { match: /\bPVC\b/i, label: "PVC", color: "#c98fc2" },
  { match: /\bEVOH\b/i, label: "EVOH", color: "#5fb3a8" },
  { match: /\bPLA\b|biodegradable|compostable/i, label: "PLA", color: "#8fc98f" },
  { match: /\bPS\b|polystyrene/i, label: "PS", color: "#a9b0bb" },
  { match: /\bPA\b|nylon|polyamide/i, label: "PA", color: "#8fb8c9" },
  { match: /foil|aluminium|aluminum|metalized|metallized/i, label: "foil", color: "#9aa3ad" },
  { match: /paper|kraft|board|carton|parchment|wax/i, label: "paper", color: "#b9925f" },
  { match: /glass/i, label: "glass", color: "#9fb6c4" },
  { match: /jute|cotton|mesh|woven/i, label: "woven", color: "#c0a878" },
];

/** Every family named in a material's technical name, in the order named. */
export function materialFamilies(name: string): Family[] {
  const found: { at: number; family: Family }[] = [];
  for (const family of FAMILIES) {
    const hit = family.match.exec(name);
    if (hit) found.push({ at: hit.index, family });
  }
  return found.sort((a, b) => a.at - b.at).map((entry) => entry.family);
}

export function MaterialStack({
  name,
  size = 44,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const families = materialFamilies(name);
  if (families.length === 0) return null;

  return (
    <span
      className={className}
      style={{ width: size, height: size }}
      title={`Layer stack: ${families.map((family) => family.label).join(" / ")}`}
    >
      <span
        style={{
          display: "grid",
          gridTemplateRows: `repeat(${families.length}, minmax(0, 1fr))`,
          width: "100%",
          height: "100%",
          gap: 1,
        }}
      >
        {families.map((family, index) => (
          <span key={`${family.label}-${index}`} style={{ background: family.color }} />
        ))}
      </span>
    </span>
  );
}
