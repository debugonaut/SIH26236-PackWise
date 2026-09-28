import * as React from "react";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { RequirementCalculator } from "@/components/demo/requirement-calculator";

export function CalculatorSection() {
  return (
    <div id="calculator" className="relative z-10 scroll-mt-24">
      <Container className="pt-8 pb-14 lg:pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">
              Live Barrier Specification Engine
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Drag the sliders — the requirement and film verdicts update live.
            </p>
          </div>
          <Tag>Try it live</Tag>
        </div>
        <RequirementCalculator />
      </Container>
    </div>
  );
}
