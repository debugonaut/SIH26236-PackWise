import { Hero } from "@/components/sections/hero";
import { TaglineBand } from "@/components/sections/tagline-band";
import { Problem } from "@/components/sections/problem";
import { Chain } from "@/components/sections/chain";
import { CalculatorSection } from "@/components/sections/calculator-section";
import { BarrierRidges } from "@/components/sections/barrier-ridges";
import { Conditions } from "@/components/sections/conditions";
import { Provenance } from "@/components/sections/provenance";
import { Personas } from "@/components/sections/personas";
import { Coverage } from "@/components/sections/coverage";
import { Questions } from "@/components/sections/questions";
import { Closing } from "@/components/sections/closing";

export default function Page() {
  return (
    <>
      {/* 1. Hero Stage */}
      <Hero />

      {/* 2. Tagline Band */}
      <TaglineBand />

      {/* 3. 01 · The Problem */}
      <Problem />

      {/* 4. 02 · How it works */}
      <Chain />

      {/* 5. Live Simulation Engine */}
      <CalculatorSection />

      {/* 6. Deep Technical Evidence & Proofs */}
      <BarrierRidges />
      <Conditions />
      <Provenance />
      <Personas />
      <Coverage />
      <Questions />
      <Closing />
    </>
  );
}
