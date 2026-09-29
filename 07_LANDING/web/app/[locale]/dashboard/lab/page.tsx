"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RecommendationWizard } from "@/components/dashboard/recommendation-wizard";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { Link } from "@/i18n/routing";

/* ---------------------------------------------------------------------------
   /dashboard/lab — auth-free harness for the full wizard + engine loop.

   Exists so the wizard→engine→results flow can be exercised in a browser
   without Firebase credentials. Same component the real dashboard renders;
   only the shell and the auth gate differ. Remove before submission or keep
   as the team's test bench.

   It renders outside the (shell) frame, so it carries its own language picker
   — the one control that must never be missing from a page.
--------------------------------------------------------------------------- */

export default function WizardLabPage() {
  const t = useTranslations("Dashboard.lab");

  // Force dark for review; restore the stored theme on unmount.
  React.useEffect(() => {
    const stored = localStorage.getItem("sih26236-theme");
    const wasDark = document.documentElement.classList.contains("dark");
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    return () => {
      const backToDark = wasDark || stored === "dark";
      document.documentElement.classList.toggle("dark", backToDark);
      document.documentElement.style.colorScheme = backToDark ? "dark" : "light";
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-field text-fg">
      <header className="border-b border-line px-5 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
              {t("eyebrow")}
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">{t("title")}</h1>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              href="/dashboard"
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              {t("backToDashboard")}
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-8">
        <RecommendationWizard />
      </main>
    </div>
  );
}
