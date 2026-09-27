"use client";

import * as React from "react";
import { RecommendationWizard } from "@/components/dashboard/recommendation-wizard";

/* ---------------------------------------------------------------------------
   /dashboard/lab — auth-free harness for the full wizard + engine loop.

   Exists so the wizard→engine→results flow can be exercised in a browser
   without Firebase credentials. Same component the real dashboard renders;
   only the shell and the auth gate differ. Remove before submission or keep
   as the team's test bench.
--------------------------------------------------------------------------- */

export default function WizardLabPage() {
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
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
              Wizard lab · engine loop test · no auth
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">
              Recommendation wizard — full flow
            </h1>
          </div>
          <a
            href="/dashboard"
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            Real dashboard →
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-8">
        <RecommendationWizard />
      </main>
    </div>
  );
}
