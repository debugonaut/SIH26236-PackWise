import * as React from "react";
import type { Metadata } from "next";
import { Link } from "@/i18n/routing";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import {
  FileText,
  ShieldCheck,
  Scale,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  HelpCircle,
  Database,
  Lock,
} from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Terms of Service · Packaging Advisor (SIH26236)",
  description:
    "Terms of service, engineering advisory conditions, empirical ASTM models, and usage governance for Packaging Advisor.",
};

const SECTIONS = [
  { id: "acceptance", title: "1. Acceptance of Terms & Scope" },
  { id: "advisory-nature", title: "2. Nature of Scientific Advisory" },
  { id: "refusal-contract", title: "3. Refusal Contract (R-01..R-09)" },
  { id: "user-accounts", title: "4. Accounts & Authentication" },
  { id: "intellectual-property", title: "5. Intellectual Property & Provenance" },
  { id: "acceptable-use", title: "6. Acceptable Use & API Limits" },
  { id: "liability", title: "7. Limitation of Liability" },
  { id: "modifications", title: "8. Amendments & Evolution" },
  { id: "governance", title: "9. Governance & Contact" },
];

export default function TermsPage() {
  return (
    <div className="relative isolate pt-24 sm:pt-28 pb-20">
      {/* Background radial gradient glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] overflow-hidden"
        aria-hidden="true"
      >
        <div className="mx-auto h-full max-w-7xl bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(222,42,31,0.08),transparent)]" />
      </div>

      <Container className="max-w-5xl">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-fg-muted">
          <Link href="/" className="hover:text-fg transition">
            Home
          </Link>
          <span className="text-line-strong">/</span>
          <span className="text-fg-subtle">Legal</span>
          <span className="text-line-strong">/</span>
          <span className="text-fg font-medium">Terms of Service</span>
        </nav>

        {/* Page Header Header */}
        <header className="border-b border-line pb-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="num text-[11px] font-bold tracking-[0.18em] text-accent uppercase">
              SIH26236
            </span>
            <span className="text-line-strong">·</span>
            <Tag tone="accent">LEGAL DIRECTIVE</Tag>
            <span className="text-line-strong">·</span>
            <span className="text-xs text-fg-subtle">Version 2.4 · September 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-fg text-balance">
            Terms of Service
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-fg-muted text-balance">
            Packaging Advisor is a deterministic decision-support engine developed for the Smart India Hackathon
            (SIH26236). These terms govern access to and usage of our shelf-life calculation models, barrier
            permeability solvers (ASTM F1249 / D3985), food commodity indexes, and candidate material shortlists.
          </p>

          {/* Quick Summary Highlights */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-accent font-semibold text-xs mb-1.5">
                <Scale size={15} />
                <span>Deterministic Arithmetic</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                Zero generative guesswork. Recommendations are computed directly from documented empirical sorption isotherms and gas transmission laws.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-ok font-semibold text-xs mb-1.5">
                <ShieldCheck size={15} />
                <span>Refusal Contract</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                The platform will explicitly refuse out-of-range or scientifically invalid queries (R-01..R-09) instead of suggesting unsafe packaging.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-fg font-semibold text-xs mb-1.5">
                <AlertCircle size={15} />
                <span>Engineering Verification</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                Provided as an engineering advisory. Physical pilot barrier testing remains required before high-volume commercial food production.
              </p>
            </div>
          </div>
        </header>

        {/* Content Body with Sticky Sidebar on Desktop */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sticky Table of Contents Sidebar */}
          <aside className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-line bg-surface/70 backdrop-blur-md p-5 space-y-3">
              <p className="num text-[11px] font-bold tracking-[0.16em] uppercase text-fg-subtle">
                Clauses & Navigation
              </p>
              <nav className="flex flex-col space-y-1.5 text-xs">
                {SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="py-1.5 px-2.5 rounded-lg text-fg-muted hover:text-accent hover:bg-surface-2 transition flex items-center justify-between group"
                  >
                    <span className="truncate">{sec.title}</span>
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-accent shrink-0" />
                  </a>
                ))}
              </nav>

              <div className="pt-3 border-t border-line text-[11px] text-fg-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span>Privacy Policy:</span>
                  <Link href="/privacy" className="text-accent hover:underline font-medium">
                    Read Policy →
                  </Link>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sign In:</span>
                  <Link href="/login" className="text-fg hover:underline font-medium">
                    Platform Login →
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* Detailed Legal Content Clauses */}
          <main className="lg:col-span-8 space-y-12 text-sm text-fg-muted leading-relaxed">
            {/* Section 1 */}
            <section id="acceptance" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">01</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Acceptance of Terms & Platform Scope
                </h2>
              </div>
              <p>
                By accessing, browsing, evaluating, or interacting with the Packaging Advisor web platform (developed
                under problem statement SIH26236), you agree to be bound by these Terms of Service, along with our{" "}
                <Link href="/privacy" className="text-accent underline hover:text-accent-deep">
                  Privacy Policy
                </Link>{" "}
                and any supplementary guidelines published within the platform.
              </p>
              <p>
                The platform includes all mathematical barrier requirement calculators, candidate polymer matching
                algorithms, respiration rate solvers, sensitivity curves, and demonstration APIs. If you do not agree
                with any portion of these terms, you must discontinue platform usage immediately.
              </p>
            </section>

            {/* Section 2 */}
            <section id="advisory-nature" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">02</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Nature of Scientific Advisory & Experimental Bounds
                </h2>
              </div>
              <p>
                Packaging Advisor is designed to translate raw commodity storage characteristics (temperature, relative
                humidity, headspace, packaging surface area, and target shelf life) into required Water Vapour
                Transmission Rate (WVTR) and Oxygen Transmission Rate (OTR) target envelopes.
              </p>
              <div className="rounded-xl border border-line bg-surface-2/60 p-4 space-y-2">
                <div className="flex items-center gap-2 text-fg font-semibold text-xs">
                  <AlertCircle size={14} className="text-refuse shrink-0" />
                  <span>Important Commercial Food Production Notice</span>
                </div>
                <p className="text-xs text-fg-muted">
                  All barrier numbers are derived from published peer-reviewed literature (including Robertson 2012,
                  Yam 2009, Brody 2001, and ASTM test protocols F1249 and D3985). However, biological commodities
                  naturally exhibit variation in moisture isotherms, microbial initial loads, respiration peaks, and
                  cultivar genetics. Platform outputs represent engineering benchmarks and do not constitute an
                  unconditional commercial guarantee of shelf life. Final production lots must undergo pilot chamber
                  validation under actual supply-chain conditions.
                </p>
              </div>
            </section>

            {/* Section 3 */}
            <section id="refusal-contract" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">03</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  The Refusal Contract (R-01 through R-09)
                </h2>
              </div>
              <p>
                A core tenet of this system is that refusing an unsound query is safer than guessing. When supplied
                with conflicting, extreme, or scientifically uncharacterised inputs, the engine deliberately halts and
                returns a standard refusal code:
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                {[
                  { code: "R-01", desc: "Target shelf life exceeds biological viability" },
                  { code: "R-02", desc: "Storage temperature exceeds commodity physiological threshold" },
                  { code: "R-03", desc: "Requested relative humidity causes immediate condensation rot" },
                  { code: "R-04", desc: "Commodity respiration profile absent in empirical database" },
                  { code: "R-05", desc: "Hermetic seal violates minimum aerobic threshold (fermentation risk)" },
                  { code: "R-06", desc: "Incompatible multi-layer polymer recyclability profile" },
                  { code: "R-07", desc: "Infeasible WVTR/OTR pairing below known physical limits" },
                  { code: "R-08", desc: "Contradictory gas headspace input parameters" },
                ].map((item) => (
                  <li key={item.code} className="flex items-start gap-2 rounded-lg border border-line bg-surface p-2.5">
                    <span className="num text-[11px] font-bold text-accent shrink-0">{item.code}</span>
                    <span className="text-fg-muted">{item.desc}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs">
                Users agree not to exploit or tamper with input bounds to force simulated results outside verified empirical constraints.
              </p>
            </section>

            {/* Section 4 */}
            <section id="user-accounts" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">04</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Accounts, Authentication & Demo Access
                </h2>
              </div>
              <p>
                Packaging Advisor supports authenticated accounts via Google Identity, GitHub OAuth, and verified
                email/password, as well as an ephemeral Guest Demo mode for hackathon review.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                <li>
                  <strong className="text-fg">Account Security:</strong> You are responsible for maintaining the
                  confidentiality of your credentials and for all operations executed under your session.
                </li>
                <li>
                  <strong className="text-fg">Guest Mode:</strong> Guest sessions store temporary simulation states in
                  the browser’s local storage. Guest sessions are non-permanent and may be cleared upon browser cache reset.
                </li>
                <li>
                  <strong className="text-fg">Accuracy of Information:</strong> You agree to provide accurate email
                  details when creating an account for persistent scenario retrieval.
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section id="intellectual-property" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">05</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Intellectual Property & Academic Provenance
                </h2>
              </div>
              <p>
                The visual identity, user interface components, interactive canvas shaders, and computational integration
                codebase of Packaging Advisor are the intellectual property of the project team under SIH26236.
              </p>
              <p>
                Baseline market commodity data incorporates records indexed from Open Food Facts India (available under the
                Open Database License - ODbL). Standard food property measurements are attributed to their respective scientific
                publications and FSSAI standards.
              </p>
            </section>

            {/* Section 6 */}
            <section id="acceptable-use" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">06</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Acceptable Use & API Rate Limits
                </h2>
              </div>
              <p>
                Users agree not to:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Attempt denial-of-service, flood, or automated brute-force attacks against platform calculation endpoints;</li>
                <li>Decompile, reverse engineer, or extract proprietary model matrices for commercial software resale;</li>
                <li>Introduce malicious payloads, SQL injection, or unauthorized scripts into query inputs;</li>
                <li>Impersonate administrators, evaluation judges, or affiliated academic partners.</li>
              </ul>
            </section>

            {/* Section 7 */}
            <section id="liability" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">07</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Limitation of Liability
                </h2>
              </div>
              <p>
                To the fullest extent permitted under applicable law, the developers, hackathon coordinators, and academic
                institutions affiliated with SIH26236 shall not be liable for any direct, indirect, incidental, special,
                consequential, or exemplary damages—including but not limited to food loss, supply chain delays, crop spoilage,
                or packaging conversion expenses—resulting from the use or inability to use the recommendations provided by
                this software.
              </p>
            </section>

            {/* Section 8 */}
            <section id="modifications" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">08</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Amendments & Platform Evolution
                </h2>
              </div>
              <p>
                As additional packaging substrates (e.g., bio-based PHA, PLA metallized coatings, nanofibrillated cellulose)
                and regulatory requirements are integrated, these Terms may be updated. The date of the most recent revision
                is indicated at the top of this document. Continued use of the platform following updates constitutes
                acceptance of modified terms.
              </p>
            </section>

            {/* Section 9 */}
            <section id="governance" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-accent">09</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Governance & Contact
                </h2>
              </div>
              <p>
                For technical questions, academic verification inquiries, or institutional collaboration regarding the
                SIH26236 problem statement, please reach out to the project maintainers via the SIH coordination portal or
                through the platform’s official repository channels.
              </p>
              <div className="rounded-xl border border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                <div>
                  <p className="text-xs font-semibold text-fg">Have questions about our data practices?</p>
                  <p className="text-[11.5px] text-fg-muted mt-0.5">
                    Review how your calculation parameters and session states are securely handled.
                  </p>
                </div>
                <Link
                  href="/privacy"
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-fg text-xs font-semibold border border-line transition shrink-0"
                >
                  <span>View Privacy Policy</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </section>
          </main>
        </div>

        {/* Bottom Legal Navigation Bar */}
        <div className="mt-16 pt-8 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-fg-muted">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-fg transition">
              ← Back to Overview
            </Link>
            <span className="text-line-strong">·</span>
            <Link href="/privacy" className="hover:text-accent transition font-medium">
              Privacy Policy
            </Link>
            <span className="text-line-strong">·</span>
            <Link href="/login" className="hover:text-fg transition">
              Sign In
            </Link>
          </div>

          <a href="#main" className="hover:text-accent transition flex items-center gap-1">
            <span>Back to top</span>
            <span>↑</span>
          </a>
        </div>
      </Container>
    </div>
  );
}
