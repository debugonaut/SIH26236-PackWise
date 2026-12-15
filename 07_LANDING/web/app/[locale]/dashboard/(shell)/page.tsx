import { RecommendationWizard } from "@/components/dashboard/recommendation-wizard";

/**
 * /dashboard — the requirement builder.
 *
 * The sidebar rail, the auth gate and the dark pane all live in the (shell)
 * layout; this page is only the wizard and the column it wants to sit in. The
 * 6xl container gives the wizard room for its live summary rail (which stacks
 * under the form below the lg breakpoint).
 */
export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <RecommendationWizard />
    </div>
  );
}
