"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { RequirementCalculator } from "@/components/demo/requirement-calculator";

export function CalculatorSection() {
  const t = useTranslations("Calculator");
  return (
    <div id="calculator" className="relative z-10 scroll-mt-24">
      <Container className="pt-8 pb-14 lg:pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">
              {t("title")}
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              {t("description")}
            </p>
          </div>
          <Tag>{t("tag")}</Tag>
        </div>
        <RequirementCalculator />
      </Container>
    </div>
  );
}
