/**
 * lib/images.ts — static thumbnail manifests for commodities and materials.
 *
 * Every entry is a real photograph committed under public/images/ (sourced
 * from Wikimedia Commons, public domain or CC-BY/CC-BY-SA; per-file credits in
 * public/images/CREDITS.md). Lookup helpers return null when no image exists;
 * the Thumb component then draws a neutral typographic tile — never an emoji,
 * never a guess of what the product looks like.
 */

const COMMODITY_IMAGES: Record<string, string> = {
  MANGO_ALPHONSO: "/images/commodities/mango.jpg",
  BANANA_CAVENDISH: "/images/commodities/banana.jpg",
  PAPAYA: "/images/commodities/papaya.jpg",
  APPLE_SHIMLA: "/images/commodities/apple.jpg",
  POMEGRANATE: "/images/commodities/pomegranate.jpg",
  GUAVA_BARUIPUR: "/images/commodities/guava.jpg",
  TOMATO: "/images/commodities/tomato.jpg",
  POTATO: "/images/commodities/potato.jpg",
  ONION: "/images/commodities/onion.jpg",
  SPINACH: "/images/commodities/spinach.jpg",
  CARROT: "/images/commodities/carrot.jpg",
  BRINJAL: "/images/commodities/brinjal.jpg",
  CAPSICUM: "/images/commodities/capsicum.jpg",
  CAULIFLOWER: "/images/commodities/cauliflower.jpg",
  BITTER_GOURD: "/images/commodities/bitter-gourd.jpg",
  GREEN_PEAS: "/images/commodities/green-peas.jpg",
  CASHEW_NUT: "/images/commodities/cashew.jpg",
  ALMONDS: "/images/commodities/almonds.jpg",
  GROUNDNUT_RAW: "/images/commodities/groundnut.jpg",
  RAISINS: "/images/commodities/raisins.jpg",
  DATES_DRIED: "/images/commodities/dates.jpg",
  WALNUTS: "/images/commodities/walnuts.jpg",
  PISTACHIO: "/images/commodities/pistachio.jpg",
  WHEAT_FLOUR_WW: "/images/commodities/wheat-flour.jpg",
  RICE_RAW: "/images/commodities/rice.jpg",
  MAIZE_FLOUR: "/images/commodities/maize-flour.jpg",
  SORGHUM_GRAIN: "/images/commodities/sorghum.jpg",
  FINGER_MILLET: "/images/commodities/ragi.jpg",
  WHOLE_MILK_COW: "/images/commodities/milk.jpg",
  PANEER: "/images/commodities/paneer.jpg",
  GHEE: "/images/commodities/ghee.jpg",
  CURD_COW: "/images/commodities/curd.jpg",
  KHOA: "/images/commodities/khoa.jpg",
  CHANA_DAL_ROASTED: "/images/commodities/chana-dal.jpg",
  MURMURA: "/images/commodities/puffed-rice.jpg",
  POHA_BEATEN_RICE: "/images/commodities/poha.jpg",
  SAGO: "/images/commodities/sago.jpg",
  PAPAD_URAD: "/images/commodities/papad.jpg",
  BISCUIT_PLAIN: "/images/commodities/biscuit.jpg",
  NAMKEEN_MIX: "/images/commodities/namkeen.jpg",
  CHIPS_POTATO: "/images/commodities/chips.jpg",
  MURUKKU: "/images/commodities/murukku.jpg",
  MIXTURE_SNACK: "/images/commodities/mixture.jpg",
  AMARANTH_SORGHUM_90_10: "/images/commodities/amaranth-sorghum.jpg",
};

/** Keyed by substring of the material's technical name, checked in order. */
const MATERIAL_IMAGE_RULES: [needle: string, path: string][] = [
  ["Foil", "/images/materials/foil-laminate.jpg"],
  ["Metalized", "/images/materials/metallized-film.jpg"],
  ["Metallized", "/images/materials/metallized-film.jpg"],
  ["EVOH", "/images/materials/evoh-barrier.jpg"],
  ["PLA", "/images/materials/pla-film.jpg"],
  ["Biodegradable", "/images/materials/pla-film.jpg"],
  ["LDPE", "/images/materials/ldpe-bag.jpg"],
  ["HDPE", "/images/materials/hdpe-bottle.jpg"],
  ["PET", "/images/materials/pet-bottle.jpg"],
  ["BOPP", "/images/materials/bopp-film.jpg"],
  ["PVC", "/images/materials/pvc-film.jpg"],
];

export function commodityImage(id: string | null | undefined): string | null {
  if (!id) return null;
  return COMMODITY_IMAGES[id] ?? null;
}

export function materialImage(name: string): string | null {
  for (const [needle, path] of MATERIAL_IMAGE_RULES) {
    if (name.includes(needle)) return path;
  }
  return null;
}
