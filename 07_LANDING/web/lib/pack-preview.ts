/* ---------------------------------------------------------------------------
   pack-preview — what a material looks like as a pack.

   The engine returns a material *family* and a technical name, not a pack
   design. So this table is an illustration aid, not data: it picks a shape a
   person recognises (a bottle, a pouch, a tray) and a surface that stands in
   for the finish (glossy clear, dull silver, matte kraft). Nothing here feeds
   back into a calculation and nothing here is a spec — the caption under the
   canvas says so.

   Kept free of three.js imports on purpose: the names and the looks can be read
   (and tested) without pulling the renderer in.

   Matching is by name, in order, because the technical names nest:
   "Metalized BOPP" contains "BOPP", "Metalized PET" contains "PET", and
   "PVC/Aluminum Foil Laminate" contains "PVC". The more specific rule has to be
   asked first, so the table is ordered and the first hit wins. Anything
   unrecognised lands on the neutral pouch rather than throwing.
--------------------------------------------------------------------------- */

export type PackFormat =
  | "pillow" /* soft flow-wrap pouch */
  | "pillow-crimped" /* the same, with sealed crimped ends */
  | "stand-up" /* gusseted stand-up pouch */
  | "bottle" /* rigid bottle */
  | "clamshell" /* clear tray with a hinged lid */
  | "tray-cling" /* tray under a stretch film */
  | "flat-3-seal" /* flat sachet, sealed on three sides */
  | "layer-stack"; /* a laminate in cross-section */

/** A surface: the finish, not the structure. Colours are material families. */
export type Look = {
  color: string;
  roughness: number;
  metalness: number;
  /** How strongly the studio environment shows in the finish. */
  envMapIntensity: number;
  /** Below 1 the finish is see-through. */
  opacity?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  /** Used by the layer stack to lift the functional layer out of the stack. */
  emissive?: string;
  emissiveIntensity?: number;
  /** Only needed by an open surface, such as a film with no back face. */
  doubleSide?: boolean;
};

export type PackSpec = {
  format: PackFormat;
  /** The surface the material actually is. */
  look: Look;
  /** A second, neutral surface the format needs — a cap, a product tray. */
  accent?: Look;
  /** The layers, outer face first. `layer-stack` only. */
  stack?: { thickness: number; look: Look }[];
  /** One plain-language line for formats a person could misread. */
  note?: string;
};

/* The colours are the material families, so they read the same in either
   theme. Roughness and metalness carry most of the recognition: a matte kraft
   pouch and a metalized film differ far more in finish than in tone. */

const LDPE_LOOK: Look = {
  color: "#f4f3ee",
  roughness: 0.86,
  metalness: 0,
  envMapIntensity: 0.6,
  opacity: 0.74,
};

const HDPE_LOOK: Look = {
  color: "#f6f6f2",
  roughness: 0.44,
  metalness: 0,
  envMapIntensity: 0.8,
};

const HDPE_CAP: Look = {
  color: "#dcdcd6",
  roughness: 0.55,
  metalness: 0,
  envMapIntensity: 0.7,
};

const PET_LOOK: Look = {
  color: "#eef4f6",
  roughness: 0.06,
  metalness: 0,
  envMapIntensity: 2.1,
  opacity: 0.34,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
};

const BOPP_LOOK: Look = {
  color: "#f8f8f5",
  roughness: 0.05,
  metalness: 0,
  envMapIntensity: 2.1,
  opacity: 0.26,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
};

const PVC_CLING_LOOK: Look = {
  color: "#eef1f2",
  roughness: 0.08,
  metalness: 0,
  envMapIntensity: 2,
  opacity: 0.24,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  doubleSide: true,
};

const NEUTRAL_TRAY_LOOK: Look = {
  color: "#dcdcd8",
  roughness: 0.36,
  metalness: 0,
  envMapIntensity: 0.8,
};

const METALIZED_BOPP_LOOK: Look = {
  color: "#d9dde2",
  roughness: 0.34,
  metalness: 0.95,
  envMapIntensity: 2,
};

const FOIL_LAMINATE_LOOK: Look = {
  color: "#c6c9ce",
  roughness: 0.62,
  metalness: 0.55,
  envMapIntensity: 1,
};

const PLA_LOOK: Look = {
  color: "#c9c4a7",
  roughness: 0.95,
  metalness: 0,
  envMapIntensity: 0.45,
};

const METALIZED_PET_LOOK: Look = {
  color: "#e8ddc2",
  roughness: 0.14,
  metalness: 0.92,
  envMapIntensity: 2.1,
};

const LAYER_STACK: { thickness: number; look: Look }[] = [
  { thickness: 0.3, look: PET_LOOK },
  {
    thickness: 0.16,
    look: { color: "#c9ccd1", roughness: 0.4, metalness: 0, envMapIntensity: 0.9, opacity: 0.72 },
  },
  {
    /* The functional layer: the one the engine is really choosing for. */
    thickness: 0.24,
    look: {
      color: "#2f9e8f",
      roughness: 0.2,
      metalness: 0,
      envMapIntensity: 1.1,
      opacity: 0.86,
      emissive: "#0d3f39",
      emissiveIntensity: 0.7,
    },
  },
  { thickness: 0.34, look: LDPE_LOOK },
];

const NEUTRAL_LOOK: Look = {
  color: "#d8d6d0",
  roughness: 0.62,
  metalness: 0.05,
  envMapIntensity: 0.8,
};

const SPECS: PackSpec[] = [
  {
    format: "flat-3-seal",
    look: FOIL_LAMINATE_LOOK,
    note: "Sealed flat on three sides. Dull silver, not a mirror: a laminate with foil in it.",
  },
  {
    format: "stand-up",
    look: METALIZED_BOPP_LOOK,
    note: "Stand-up pouch with a gusseted base.",
  },
  {
    format: "stand-up",
    look: METALIZED_PET_LOOK,
    note: "Stand-up pouch. The champagne tone is the metalized finish, and its exact colour varies by supplier.",
  },
  {
    format: "stand-up",
    look: PLA_LOOK,
    note: "Stand-up pouch. Matte kraft tone and no shine — the finish, not a claim about composting.",
  },
  {
    format: "layer-stack",
    look: LAYER_STACK[2].look,
    stack: LAYER_STACK,
    note: "Not a pack on its own. This is the laminate in cross-section, with the barrier layer highlighted — it sits inside a structure, it is not the structure.",
  },
  {
    format: "bottle",
    look: HDPE_LOOK,
    accent: HDPE_CAP,
    note: "Rigid bottle. The cap is a shape detail, not part of the material.",
  },
  {
    format: "pillow",
    look: LDPE_LOOK,
    note: "Soft pillow pouch — this film is a bag, not a rigid pack.",
  },
  {
    format: "pillow-crimped",
    look: BOPP_LOOK,
    note: "Glossy flow-wrap with crimped sealed ends — the outer wrap over a pack, not a stand-alone pouch.",
  },
  {
    format: "clamshell",
    look: PET_LOOK,
    note: "Rigid clear tray with a hinged lid. Glassy and see-through.",
  },
  {
    format: "tray-cling",
    look: PVC_CLING_LOOK,
    accent: NEUTRAL_TRAY_LOOK,
    note: "The cling film is the material. The tray under it is a neutral stand-in.",
  },
];

/** Ordered: the first rule whose pattern the name matches wins. */
const RULES: { match: RegExp; spec: number }[] = [
  { match: /alumin|\bfoil\b/i, spec: 0 },
  { match: /metal+ized\s*bopp/i, spec: 1 },
  { match: /metal+ized\s*pet/i, spec: 2 },
  { match: /biodegradable|\bpla\b|compostable|bio-?based/i, spec: 3 },
  { match: /\bevoh\b|ethylene\s+vinyl/i, spec: 4 },
  { match: /\bhdpe\b/i, spec: 5 },
  { match: /\bldpe\b|\bpe-?ld\b|low[- ]density/i, spec: 6 },
  { match: /\bbopp\b|\bcpp\b|biaxially/i, spec: 7 },
  { match: /\bpet\b|polyester|\bapet\b|\brpet\b|clamshell/i, spec: 8 },
  { match: /\bpvc\b|cling|vinyl/i, spec: 9 },
];

export const NEUTRAL_PACK: PackSpec = {
  format: "pillow",
  look: NEUTRAL_LOOK,
  note: "No pack shape is on file for this material, so this is a neutral pouch.",
};

/**
 * The pack to draw for a material name. Never throws: a name with no rule, an
 * empty string and an unknown family all come back as the neutral pouch.
 */
export function resolvePackSpec(name: string | null | undefined): PackSpec {
  if (typeof name !== "string") return NEUTRAL_PACK;
  const trimmed = name.trim();
  if (trimmed === "") return NEUTRAL_PACK;
  for (const rule of RULES) {
    if (rule.match.test(trimmed)) return SPECS[rule.spec];
  }
  return NEUTRAL_PACK;
}

/** The one-line note for a material, for callers that only want the copy. */
export function packNote(name: string | null | undefined): string | null {
  return resolvePackSpec(name).note ?? null;
}
