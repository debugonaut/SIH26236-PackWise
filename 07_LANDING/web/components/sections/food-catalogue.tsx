"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/section";
import { Carousel, Card, type CarouselCard } from "@/components/ui/apple-cards-carousel";
import { IconChevronRight, IconScale, IconLayersSubtract, IconSparkles } from "@tabler/icons-react";

interface CategoryDetail {
  title: string;
  categoryTag: string;
  src: string;
  summary: string;
  tags: string[];
  lede: string;
  productCount: string;
  specs: {
    param1Label: string;
    param1Val: string;
    param2Label: string;
    param2Val: string;
    param3Label: string;
    param3Val: string;
    param4Label: string;
    param4Val: string;
  };
  materials: {
    name: string;
    role: string;
  }[];
  commodities: {
    name: string;
    localName: string;
    image: string;
    note: string;
  }[];
}

const CATEGORIES: CategoryDetail[] = [
  {
    title: "Fresh Fruits & Berries",
    categoryTag: "01 · Active Respiration & MAP",
    src: "/images/categories/fruits.jpg",
    summary: "Active respiration kinetics & equilibrium modified atmosphere (MAP)",
    tags: ["Active Respiration", "Equilibrium MAP", "Anti-Fog Coating"],
    lede: "Living fruit tissues consume O₂ and liberate CO₂ and moisture through respiration. Packaging must balance gas transmission rates (OTR/CTR) to establish an equilibrium modified atmosphere without triggering anaerobic fermentation.",
    productCount: "1,240+ Products",
    specs: {
      param1Label: "Respiration Rate (RO₂)",
      param1Val: "14.5 cm³/(kg·h) at 21% O₂",
      param2Label: "Equilibrium Atmosphere",
      param2Val: "3% – 5% O₂ / 3% – 5% CO₂",
      param3Label: "Key Spoilage Vector",
      param3Val: "Anaerobic fermentation & softening",
      param4Label: "Storage Temperature",
      param4Val: "8°C – 12°C Chilled Chain",
    },
    materials: [
      { name: "Micro-Perforated LDPE", role: "Gas transmission matching high produce respiration" },
      { name: "Anti-Fog BOPP Clamshell", role: "Zero droplet coalescence and high clarity display" },
      { name: "Rigid PLA Produce Tray", role: "Crush protection with biodegradable material" },
    ],
    commodities: [
      { name: "Guava (cv. Baruipur)", localName: "Peyara", image: "/images/commodities/guava.jpg", note: "P02 calibrated MAP baseline" },
      { name: "Alphonso Mango", localName: "Hapus", image: "/images/commodities/mango.jpg", note: "High ethylene & aroma sensitivity" },
      { name: "Shimla Apple", localName: "Seb", image: "/images/commodities/apple.jpg", note: "Firmness retention under controlled OTR" },
      { name: "Fresh Pomegranate", localName: "Anar", image: "/images/commodities/pomegranate.jpg", note: "Aril desiccation prevention" },
    ],
  },
  {
    title: "Fresh Vegetables",
    categoryTag: "02 · Transpiration & Anti-Fog",
    src: "/images/categories/vegetables.jpg",
    summary: "Anti-fog transpiration control & liquid condensation mitigation",
    tags: ["Transpiration", "Anti-Fog Film", "Microbial Guard"],
    lede: "Moisture-saturated produce with water contents reaching 93%. Transpiration inside sealed packs creates liquid condensation droplets that accelerate bacterial soft rot (Erwinia carotovora) and yellowing.",
    productCount: "980+ Products",
    specs: {
      param1Label: "Water Content Range",
      param1Val: "86.0% – 93.4% moisture",
      param2Label: "Humidity Target",
      param2Val: "90% – 95% RH without condensation",
      param3Label: "Key Spoilage Vector",
      param3Val: "Free water droplets & microbial rot",
      param4Label: "Storage Temperature",
      param4Val: "10°C – 14°C Cool Storage",
    },
    materials: [
      { name: "Anti-Fog Co-ex Polypropylene", role: "Spreads moisture into an invisible continuous sheet" },
      { name: "Macro-Vented Polyethylene", role: "Rapid dissipation of field heat and humidity" },
      { name: "Ventilated Corrugate Punnet", role: "Moisture cushioning with structural protection" },
    ],
    commodities: [
      { name: "Vine Tomato", localName: "Tamatar", image: "/images/commodities/tomato.jpg", note: "93.1% moisture, anti-fog essential" },
      { name: "Green Peas (fresh)", localName: "Hari Matar", image: "/images/commodities/green-peas.jpg", note: "Rapid sugar-to-starch conversion" },
      { name: "Green Capsicum", localName: "Shimla Mirch", image: "/images/commodities/capsicum.jpg", note: "93.4% moisture, wilting protection" },
      { name: "Crisp Carrot", localName: "Gajar", image: "/images/commodities/carrot.jpg", note: "Surface moisture & white-blush guard" },
    ],
  },
  {
    title: "Dry Fruits & Nuts",
    categoryTag: "03 · Lipid Oxidation & Barrier",
    src: "/images/categories/dry-fruits.jpg",
    summary: "Oxygen-impermeable barrier halting lipid autoxidation and rancidity",
    tags: ["Lipid Oxidation", "Ultra-Low OTR", "Nitrogen Flush"],
    lede: "High-value commodities containing up to 64.5% polyunsaturated fatty acids. Exposure to trace atmospheric oxygen initiates autoxidation, producing volatile hexanals and rancid flavors.",
    productCount: "860+ Products",
    specs: {
      param1Label: "Fat Content Range",
      param1Val: "43.9% – 64.5% crude lipids",
      param2Label: "Water Activity (aw)",
      param2Val: "0.20 – 0.35 strict dryness",
      param3Label: "Key Spoilage Vector",
      param3Val: "Oxidative rancidity & crunch loss",
      param4Label: "Target Atmosphere",
      param4Val: "100% N₂ Flush (Zero Oxygen)",
    },
    materials: [
      { name: "Metallized PET (MET-PET / PE)", role: "OTR < 1.0 cm³/(m²·day) with high light barrier" },
      { name: "Aluminum Foil 3-Ply Laminate", role: "Zero gas & water vapor transmission" },
      { name: "EVOH High-Barrier Pouch", role: "Transparent oxygen barrier with nitrogen flush" },
    ],
    commodities: [
      { name: "Roasted Pistachio", localName: "Pista", image: "/images/pista.avif", note: "51.6% fat, chlorophyll & crunch guard" },
      { name: "Raw Almonds", localName: "Badam", image: "/images/commodities/almonds.jpg", note: "58.9% fat, puncture-resistant barrier" },
      { name: "Premium Cashew", localName: "Kaju", image: "/images/commodities/cashew.jpg", note: "43.9% fat, nitrogen-flushed pouch" },
      { name: "Walnut Halves", localName: "Akhrot", image: "/images/commodities/walnuts.jpg", note: "64.5% fat, extreme oxygen sensitivity" },
    ],
  },
  {
    title: "Dairy & Cultured Foods",
    categoryTag: "04 · Cold Chain & Hermetic",
    src: "/images/categories/dairy.jpg",
    summary: "UV/visible photo-oxidation shield & aroma-locking vacuum barrier",
    tags: ["Light Barrier", "Cold Chain", "EVOH Vacuum Skin"],
    lede: "Fragile protein and milkfat matrices sensitive to light-induced photo-oxidation (riboflavin breakdown), mold growth, and moisture exudation (syneresis). Demands hermetic barrier and light exclusion.",
    productCount: "740+ Products",
    specs: {
      param1Label: "Fat Matrix Range",
      param1Val: "3.9% (milk) to 99.5% (ghee)",
      param2Label: "Light Sensitivity",
      param2Val: "High (UV & blue light oxidation)",
      param3Label: "Key Spoilage Vector",
      param3Val: "Souring, syneresis & off-notes",
      param4Label: "Cold Chain Storage",
      param4Val: "2°C – 4°C Strict Chilled",
    },
    materials: [
      { name: "EVOH Thermoformed Barrier Film", role: "Zero oxygen ingress for vacuumed paneer blocks" },
      { name: "Opaque Pigmented HDPE Bottles", role: "Light blocking for fluid dairy beverages" },
      { name: "Tinplate / Multi-Layer Foil Tub", role: "Aroma lock and moisture zero for pure ghee" },
    ],
    commodities: [
      { name: "Fresh Paneer", localName: "Paneer", image: "/images/commodities/paneer.jpg", note: "54% moisture, vacuum skin pack" },
      { name: "Clarified Butter (Ghee)", localName: "Shuddh Ghee", image: "/images/commodities/ghee.jpg", note: "99.5% fat, photo-oxidation shield" },
      { name: "Cow Milk", localName: "Doodh", image: "/images/commodities/milk.jpg", note: "Aseptic barrier with UV filter" },
      { name: "Traditional Khoa/Mawa", localName: "Khoya", image: "/images/commodities/khoa.jpg", note: "25% moisture, microbial protection" },
    ],
  },
  {
    title: "Grains, Millets & Bakery",
    categoryTag: "05 · Isotherms & Sorption",
    src: "/images/categories/grains.jpg",
    summary: "Heiss-Eichner moisture migration barrier below critical aw 0.60",
    tags: ["GAB Isotherm", "Critical aw 0.60", "BOPP Barrier"],
    lede: "Low-moisture staples governed mathematically by the Heiss-Eichner equation and GAB sorption isotherms. Preventing moisture migration past the critical aw = 0.60 boundary is critical to multi-year stability.",
    productCount: "2,150+ Products",
    specs: {
      param1Label: "Initial Moisture (Mi)",
      param1Val: "5.0% – 12.5% dry basis",
      param2Label: "Critical Moisture (Mc)",
      param2Val: "7.5% at aw = 0.60 threshold",
      param3Label: "Key Spoilage Vector",
      param3Val: "Moisture gain, mold growth, caking",
      param4Label: "Storage Regime",
      param4Val: "Ambient Dry Storage",
    },
    materials: [
      { name: "Biaxially Oriented PP (BOPP)", role: "Tensile moisture barrier for consumer packs" },
      { name: "Metallized Film / Multi-Wall", role: "High-humidity tropical transit barrier" },
      { name: "LDPE Liner + Woven Sacks", role: "Pest barrier and bulk grain transport" },
    ],
    commodities: [
      { name: "Amaranth-Sorghum Mix", localName: "R03 Baseline", image: "/images/commodities/amaranth-sorghum.jpg", note: "1,423 days shelf-life validated" },
      { name: "Whole Wheat Atta", localName: "Gehun Atta", image: "/images/commodities/wheat-flour.jpg", note: "12.2% moisture, caking prevention" },
      { name: "Finger Millet (Ragi)", localName: "Ragi", image: "/images/commodities/ragi.jpg", note: "Hydrophobic bran protection" },
      { name: "Bakery Biscuits", localName: "Sada Biscuit", image: "/images/commodities/biscuit.jpg", note: "Initial moisture 3%, strict seal" },
    ],
  },
  {
    title: "Snacks, Namkeen & Chips",
    categoryTag: "06 · Crispness & Gas Flush",
    src: "/images/categories/snacks.jpg",
    summary: "Nitrogen gas cushion packaging preserving brittle fracture & crunch",
    tags: ["Zero WVTR", "N₂ Gas Cushion", "Crunch Retention"],
    lede: "Fried and roasted Indian snacks requiring near-zero moisture transmission (WVTR) and nitrogen gas flushing (N₂) to prevent sogginess, lipid oxidation, and loss of signature fracture crunch.",
    productCount: "1,890+ Products",
    specs: {
      param1Label: "Initial Water Level",
      param1Val: "1.5% – 3.0% strict dryness",
      param2Label: "Lipid Fraction",
      param2Val: "20.0% – 35.0% fried oil",
      param3Label: "Key Spoilage Vector",
      param3Val: "Loss of crispness & oil oxidation",
      param4Label: "Packaging Atmosphere",
      param4Val: "100% N₂ Gas Cushion",
    },
    materials: [
      { name: "Metallized BOPP / CPP Laminate", role: "WVTR < 0.5 g/(m²·day) and nitrogen containment" },
      { name: "Multi-Layer Barrier Pillow Pack", role: "Hermetic seal with gas cushion inflation" },
      { name: "Foil Stand-Up Pouch with Zip", role: "Moisture zero barrier with resealability" },
    ],
    commodities: [
      { name: "Potato Chips", localName: "Aloo Wafers", image: "/images/commodities/chips.jpg", note: "35% fat, 2% moisture, N₂ flush" },
      { name: "Sev & Namkeen Mix", localName: "Namkeen", image: "/images/commodities/namkeen.jpg", note: "Crunch retention under monsoon humidity" },
      { name: "Rice-Lentil Murukku", localName: "Murukku", image: "/images/commodities/murukku.jpg", note: "Fragile matrix & moisture barrier" },
      { name: "Roasted Chana Dal", localName: "Bhuna Chana", image: "/images/commodities/chana-dal.jpg", note: "Dry crispness preservation" },
    ],
  },
];

export function FoodCatalogue() {
  const cards: CarouselCard[] = CATEGORIES.map((cat) => ({
    src: cat.src,
    title: cat.title,
    category: cat.categoryTag,
    description: cat.summary,
    tags: cat.tags,
    productCount: cat.productCount,
    content: (
      <div className="flex flex-col gap-8">
        {/* Hero image in modal */}
        <div className="relative h-60 w-full overflow-hidden rounded-2xl sm:h-72 bg-surface-2">
          <Image
            src={cat.src}
            alt={cat.title}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <span className="num text-xs font-bold uppercase tracking-wider text-accent-light">
              {cat.categoryTag}
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold mt-1 text-white">
              {cat.title}
            </h3>
            <p className="text-xs text-white/80 mt-0.5">
              {cat.productCount} in system catalogue
            </p>
          </div>
        </div>

        {/* Lede */}
        <p className="text-sm sm:text-base leading-relaxed text-fg-muted">
          {cat.lede}
        </p>

        {/* 1. Engineering Specifications */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-accent mb-3">
            <IconScale className="w-4 h-4" /> Preservation Science & Parameters
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface-2/70 border border-line/60">
              <div className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wider">
                {cat.specs.param1Label}
              </div>
              <div className="text-sm font-bold text-fg mt-1">
                {cat.specs.param1Val}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-2/70 border border-line/60">
              <div className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wider">
                {cat.specs.param2Label}
              </div>
              <div className="text-sm font-bold text-fg mt-1">
                {cat.specs.param2Val}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-2/70 border border-line/60">
              <div className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wider">
                {cat.specs.param3Label}
              </div>
              <div className="text-sm font-bold text-fg mt-1">
                {cat.specs.param3Val}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-2/70 border border-line/60">
              <div className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wider">
                {cat.specs.param4Label}
              </div>
              <div className="text-sm font-bold text-fg mt-1">
                {cat.specs.param4Val}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Covered Commodities */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-accent mb-3">
            <IconSparkles className="w-4 h-4" /> Covered Indian Commodities
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {cat.commodities.map((item) => (
              <div
                key={item.name}
                className="group/crop rounded-xl overflow-hidden border border-line/70 bg-surface-2/40 p-2.5 transition-all hover:border-line-strong"
              >
                <div className="relative h-24 w-full rounded-lg overflow-hidden bg-black/10 mb-2">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="160px"
                    className="object-cover transition-transform duration-300 group-hover/crop:scale-105"
                  />
                </div>
                <div className="font-semibold text-xs text-fg leading-tight truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-accent font-medium mt-0.5">
                  {item.localName}
                </div>
                <div className="text-[10px] text-fg-subtle mt-1 leading-snug line-clamp-2">
                  {item.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Recommended Materials */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-accent mb-3">
            <IconLayersSubtract className="w-4 h-4" /> Recommended Packaging Structures
          </h4>
          <div className="space-y-2.5">
            {cat.materials.map((mat) => (
              <div
                key={mat.name}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-line/60 bg-surface-2/30"
              >
                <div>
                  <div className="font-semibold text-sm text-fg">{mat.name}</div>
                  <div className="text-xs text-fg-muted mt-0.5">{mat.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="pt-2 flex justify-end">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent/90 transition-all"
          >
            Test in Live Engine <IconChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    ),
  }));

  return (
    <Section id="food-catalogue" tone="surface">
      <SectionHeading
        eyebrow="03 · Food Catalogue"
        title="Physical Models Across 8,500+ Indian Retail Foods"
        lede="Explore the food categories covered by PackWise. Each category couples verified biological properties — respiration kinetics, GAB sorption isotherms, and lipid oxidation thresholds — with optimal barrier polymers."
      />

      <Carousel items={cards.map((card, index) => <Card key={card.title} card={card} index={index} revealTextOnHover={true} />)} />

      <p className="mt-2 text-[13px] leading-relaxed text-fg-subtle">
        Scroll horizontally to explore categories • Tap any card to open detailed engineering specifications & commodities.
      </p>
    </Section>
  );
}

export default FoodCatalogue;
