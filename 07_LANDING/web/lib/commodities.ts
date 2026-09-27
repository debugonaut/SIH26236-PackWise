/**
 * lib/commodities.ts — the commodity autocomplete list and the category autofill
 * table, both taken from `backend/seed/commodities.py`.
 *
 * Nothing here is invented. The 42 partial rows carry the IFCT 2017 (R06)
 * moisture and fat values entered in the seed; the two full rows carry the
 * measured guava respiration rates (P02_Mangaraj_2014) and the
 * amaranth-sorghum moisture and critical moisture (R03_Gichau_2020).
 *
 * The boolean flags the database stores — `respires`, `fat_rich`,
 * `moisture_sensitive` — are derived here from the same numbers rather than
 * retyped, because the seed derives them the same way:
 *   respires           = the row is fresh produce (fruit or vegetable)
 *   fat_rich           = fat >= 10 g/100 g
 *   moisture_sensitive = moisture <= 15 g/100 g
 *
 * The category defaults are the *median* of the rows in that category, computed
 * at module load, so a prefilled value can always be traced back to the rows it
 * came from — and the dashboard labels it as a starting value, never as the
 * user's own measurement.
 */

export type CommodityCategory =
  | "fruit"
  | "vegetable"
  | "dry_fruit"
  | "bakery"
  | "dairy"
  | "snack";

export type Commodity = {
  id: string;
  name: string;
  nameLocal: string | null;
  category: CommodityCategory;
  /** g/100 g edible portion, IFCT 2017 unless noted. */
  moisturePct: number | null;
  /** g/100 g edible portion, IFCT 2017 unless noted. */
  fatPct: number | null;
  respires: boolean;
  fatRich: boolean;
  moistureSensitive: boolean;
  /** cm³/(kg·h) at ambient, only where the seed holds a measured value. */
  respirationRate: number | null;
  completeness: "FULL" | "PARTIAL";
  source: string;
};

export const CATEGORY_LABELS: Record<CommodityCategory, string> = {
  fruit: "Fruit (fresh)",
  vegetable: "Vegetable (fresh)",
  dry_fruit: "Dry fruit and nuts",
  bakery: "Flour, grain and bakery",
  dairy: "Dairy",
  snack: "Snack and dry food",
};

/** One line of plain language per category, used beside the dropdown. */
export const CATEGORY_PLAIN: Record<CommodityCategory, string> = {
  fruit: "Fresh fruit keeps breathing after it is picked, so the film has to let oxygen in.",
  vegetable:
    "Fresh vegetables keep breathing after harvest, so the film has to let oxygen in without letting the pack dry out.",
  dry_fruit: "Dry fruit and nuts go rancid when they take up oxygen, and oily ones can soak the film.",
  bakery: "Flour, grain and bakery products lose crispness by taking up moisture, not oxygen.",
  dairy: "Dairy is mostly limited by moisture loss and by fat turning rancid on contact with air.",
  snack: "Snacks and dry foods are judged on crispness, so the moisture that gets in sets the shelf life.",
};

export const CATEGORIES: CommodityCategory[] = [
  "fruit",
  "vegetable",
  "dry_fruit",
  "bakery",
  "dairy",
  "snack",
];

export function isProduceCategory(category: CommodityCategory | ""): boolean {
  return category === "fruit" || category === "vegetable";
}

/* -------------------------------------------------------------------------- */
/* The catalogue                                                               */
/* -------------------------------------------------------------------------- */

type PartialRow = [
  id: string,
  name: string,
  nameLocal: string,
  category: CommodityCategory,
  moisture: number,
  fat: number,
];

/** IFCT 2017 (R06), per 100 g edible portion — seed/commodities.py PART B. */
const IFCT_ROWS: PartialRow[] = [
  // Fruits
  ["MANGO_ALPHONSO", "Mango (Alphonso)", "Aam (Alphonso)", "fruit", 83.0, 0.4],
  ["BANANA_CAVENDISH", "Banana (Cavendish)", "Kela", "fruit", 70.1, 0.3],
  ["PAPAYA", "Papaya", "Papita", "fruit", 90.8, 0.1],
  ["APPLE_SHIMLA", "Apple (Shimla)", "Seb", "fruit", 84.6, 0.3],
  ["POMEGRANATE", "Pomegranate", "Anar", "fruit", 78.0, 0.1],
  // Vegetables
  ["TOMATO", "Tomato", "Tamatar", "vegetable", 93.1, 0.2],
  ["POTATO", "Potato", "Aloo", "vegetable", 74.7, 0.1],
  ["ONION", "Onion", "Pyaz", "vegetable", 86.8, 0.1],
  ["SPINACH", "Spinach", "Palak", "vegetable", 92.0, 0.7],
  ["CARROT", "Carrot", "Gajar", "vegetable", 86.0, 0.2],
  ["BRINJAL", "Brinjal (Aubergine)", "Baingan", "vegetable", 92.7, 0.3],
  ["CAPSICUM", "Capsicum (Green)", "Shimla mirch", "vegetable", 93.4, 0.3],
  ["CAULIFLOWER", "Cauliflower", "Phool gobhi", "vegetable", 90.8, 0.4],
  ["BITTER_GOURD", "Bitter Gourd", "Karela", "vegetable", 92.4, 0.2],
  ["GREEN_PEAS", "Green Peas (fresh)", "Matar (hari)", "vegetable", 72.0, 0.4],
  // Dry fruit and nuts
  ["CASHEW_NUT", "Cashew Nut", "Kaju", "dry_fruit", 3.2, 43.9],
  ["ALMONDS", "Almonds", "Badam", "dry_fruit", 5.2, 58.9],
  ["GROUNDNUT_RAW", "Groundnut (raw)", "Moongphali", "dry_fruit", 3.0, 49.4],
  ["RAISINS", "Raisins", "Kishmish", "dry_fruit", 19.6, 0.6],
  ["DATES_DRIED", "Dates (dried)", "Khajoor (sukha)", "dry_fruit", 15.3, 0.6],
  ["WALNUTS", "Walnuts", "Akhrot", "dry_fruit", 3.5, 64.5],
  ["PISTACHIO", "Pistachio", "Pista", "dry_fruit", 3.9, 51.6],
  // Flour, grain and bakery
  ["WHEAT_FLOUR_WW", "Wheat Flour (whole wheat)", "Atta (gehun)", "bakery", 12.2, 1.7],
  ["RICE_RAW", "Rice (raw, milled)", "Chawal (safed)", "bakery", 11.6, 0.5],
  ["MAIZE_FLOUR", "Maize Flour", "Makki ka atta", "bakery", 12.5, 3.6],
  ["SORGHUM_GRAIN", "Sorghum (jowar) grain", "Jowar", "bakery", 11.2, 3.4],
  ["FINGER_MILLET", "Finger Millet (ragi)", "Ragi", "bakery", 13.1, 1.3],
  // Dairy
  ["WHOLE_MILK_COW", "Cow Milk (whole)", "Gaye ka doodh", "dairy", 87.3, 3.9],
  ["PANEER", "Paneer", "Paneer", "dairy", 54.0, 20.8],
  ["GHEE", "Ghee (clarified butter)", "Ghee", "dairy", 0.3, 99.5],
  ["CURD_COW", "Curd (cow milk)", "Dahi (gaye)", "dairy", 87.5, 4.0],
  ["KHOA", "Khoa (mawa)", "Khoya", "dairy", 25.0, 26.0],
  // Snacks and dry foods
  ["CHANA_DAL_ROASTED", "Roasted Chana Dal", "Bhuna chana", "snack", 8.3, 5.6],
  ["MURMURA", "Puffed Rice", "Murmura", "snack", 11.5, 0.5],
  ["POHA_BEATEN_RICE", "Beaten Rice (poha)", "Poha", "snack", 10.6, 1.0],
  ["SAGO", "Sago (sabudana)", "Sabudana", "snack", 11.5, 0.2],
  ["PAPAD_URAD", "Papad (urad dal)", "Papad", "snack", 10.9, 2.3],
  ["BISCUIT_PLAIN", "Plain Biscuit", "Biscuit (sada)", "snack", 3.0, 14.7],
  ["NAMKEEN_MIX", "Namkeen (mixed)", "Namkeen", "snack", 2.5, 30.0],
  ["CHIPS_POTATO", "Potato Chips", "Aloo chips", "snack", 2.0, 35.0],
  ["MURUKKU", "Murukku (rice-lentil)", "Murukku", "snack", 3.0, 20.0],
  ["MIXTURE_SNACK", "Mixture Snack", "Mixture", "snack", 2.5, 28.0],
];

const IFCT_SOURCE = "IFCT 2017 (R06)";

const PARTIAL: Commodity[] = IFCT_ROWS.map(([id, name, nameLocal, category, moisture, fat]) => ({
  id,
  name,
  nameLocal,
  category,
  moisturePct: moisture,
  fatPct: fat,
  respires: category === "fruit" || category === "vegetable",
  fatRich: fat >= 10,
  moistureSensitive: moisture <= 15,
  respirationRate: null,
  completeness: "PARTIAL",
  source: IFCT_SOURCE,
}));

/**
 * The two fully validated rows. Guava's moisture and fat are the values the API
 * contract's worked example supplies for the same commodity (API_CONTRACT.md
 * §4); its respiration rates are the measured ambient rate and the implied
 * equilibrium rate at 10 °C from PRODUCE_AND_MAP_DATA.md §2.3 and
 * PHYSICS_SPEC.md §3.3.
 */
const FULL: Commodity[] = [
  {
    id: "GUAVA_BARUIPUR",
    name: "Guava cv. Baruipur",
    nameLocal: "Peyara (Baruipur)",
    category: "fruit",
    moisturePct: 82.0,
    fatPct: 0.6,
    respires: true,
    fatRich: false,
    moistureSensitive: false,
    respirationRate: 14.5,
    completeness: "FULL",
    source: "P02_Mangaraj_2014 · moisture from API_CONTRACT.md §4 example",
  },
  {
    id: "AMARANTH_SORGHUM_90_10",
    name: "Amaranth-Sorghum Complementary Food (90:10)",
    nameLocal: "Amaranth-Sorghum (steeped and germinated)",
    category: "bakery",
    moisturePct: 5.0,
    fatPct: null,
    respires: false,
    fatRich: false,
    moistureSensitive: true,
    respirationRate: null,
    completeness: "FULL",
    source: "R03_Gichau_2020 · critical moisture 7.5 %wb at aw 0.60",
  },
];

export const COMMODITIES: Commodity[] = [...FULL, ...PARTIAL];

/** Critical moisture the seed holds for a commodity, where it holds one. */
export const CRITICAL_MOISTURE: Record<string, number> = {
  AMARANTH_SORGHUM_90_10: 7.5,
};

/* -------------------------------------------------------------------------- */
/* Category autofill table                                                     */
/* -------------------------------------------------------------------------- */

export type CategoryDefaults = {
  category: CommodityCategory;
  label: string;
  /** Median of the catalogue rows in this category. */
  moisturePct: number;
  fatPct: number;
  respires: boolean;
  /** How many catalogue rows the medians were taken from. */
  sampleSize: number;
};

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const value = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Number(value.toFixed(2));
}

export const CATEGORY_DEFAULTS: Record<CommodityCategory, CategoryDefaults> = CATEGORIES.reduce(
  (acc, category) => {
    const rows = COMMODITIES.filter((row) => row.category === category);
    acc[category] = {
      category,
      label: CATEGORY_LABELS[category],
      moisturePct: median(rows.map((row) => row.moisturePct ?? 0)),
      fatPct: median(rows.map((row) => row.fatPct ?? 0)),
      respires: category === "fruit" || category === "vegetable",
      sampleSize: rows.length,
    };
    return acc;
  },
  {} as Record<CommodityCategory, CategoryDefaults>,
);

/* -------------------------------------------------------------------------- */
/* Lookup                                                                      */
/* -------------------------------------------------------------------------- */

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Exact (case and punctuation insensitive) match on the English or local name. */
export function findCommodity(value: string): Commodity | undefined {
  const needle = normalise(value);
  if (!needle) return undefined;
  return COMMODITIES.find(
    (row) => normalise(row.name) === needle || (row.nameLocal && normalise(row.nameLocal) === needle),
  );
}

export function findCommodityById(id: string): Commodity | undefined {
  return COMMODITIES.find((row) => row.id === id);
}

/**
 * Ranked search: a name that starts with what was typed beats a word inside the
 * name, which beats a match on the local name or the category.
 */
export function searchCommodities(query: string, limit = 8): Commodity[] {
  const needle = normalise(query);
  if (!needle) return [];

  const scored: { row: Commodity; score: number }[] = [];

  for (const row of COMMODITIES) {
    const name = normalise(row.name);
    const local = row.nameLocal ? normalise(row.nameLocal) : "";
    const category = normalise(CATEGORY_LABELS[row.category]);
    const id = normalise(row.id);

    let score = -1;
    if (name.startsWith(needle)) score = 0;
    else if (name.split(" ").some((word) => word.startsWith(needle))) score = 1;
    else if (name.includes(needle)) score = 2;
    else if (local.startsWith(needle)) score = 3;
    else if (local.includes(needle)) score = 4;
    else if (category.includes(needle)) score = 5;
    else if (id.includes(needle)) score = 6;
    if (score >= 0) scored.push({ row, score });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.row.name.localeCompare(b.row.name))
    .slice(0, limit)
    .map((entry) => entry.row);
}

/** `Plain Biscuit · Biscuit (sada)` — used in the autocomplete list. */
export function commoditySubtitle(row: Commodity): string {
  const parts = [row.nameLocal, CATEGORY_LABELS[row.category]].filter(Boolean);
  return parts.join(" · ");
}
