import { Hero } from "@/components/sections/hero";
import { TaglineBand } from "@/components/sections/tagline-band";
import { Problem } from "@/components/sections/problem";
import { Chain } from "@/components/sections/chain";
import { Example } from "@/components/sections/example";
import { BarrierRidges } from "@/components/sections/barrier-ridges";
import { Conditions } from "@/components/sections/conditions";
import { Provenance } from "@/components/sections/provenance";
import { Sensitivity } from "@/components/sections/sensitivity";
import { Refusal } from "@/components/sections/refusal";
import { Personas } from "@/components/sections/personas";
import { Coverage } from "@/components/sections/coverage";
import { Limits } from "@/components/sections/limits";
import { Questions } from "@/components/sections/questions";
import { Closing } from "@/components/sections/closing";

export default function Page() {
  return (
    <>
      <Hero />
      <TaglineBand />
      <Problem />
      <Chain />
      <Example />
      <BarrierRidges />
      <Conditions />
      <Provenance />
      <Sensitivity />
      <Refusal />
      <Personas />
      <Coverage />
      <Limits />
      <Questions />
      <Closing />
    </>
  );
}
