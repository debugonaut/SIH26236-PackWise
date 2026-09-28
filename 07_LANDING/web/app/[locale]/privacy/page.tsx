import * as React from "react";
import type { Metadata } from "next";
import { Link } from "@/i18n/routing";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import {
  ShieldCheck,
  Lock,
  Database,
  ArrowRight,
  Check,
  AlertCircle,
  FileText,
  Activity,
  Layers,
} from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Privacy Policy · Packaging Advisor (SIH26236)",
  description:
    "Privacy policy, data protection governance, zero-tracker guarantee, and offline calculation standards for Packaging Advisor.",
};

const SECTIONS = [
  { id: "collection", title: "1. Information We Collect" },
  { id: "usage", title: "2. How We Use Your Data" },
  { id: "ephemeral-guarantee", title: "3. Ephemeral Calculation Guarantee" },
  { id: "cookies", title: "4. Cookies & Local Storage" },
  { id: "infrastructure", title: "5. Third-Party Infrastructure" },
  { id: "security", title: "6. Security & Encryption Standards" },
  { id: "user-rights", title: "7. User Rights & Data Deletion" },
  { id: "compliance", title: "8. Regulatory Compliance (DPDPA/GDPR)" },
  { id: "contact", title: "9. Contact & Inquiries" },
];

export default function PrivacyPage() {
  return (
    <div className="relative isolate pt-24 sm:pt-28 pb-20">
      {/* Background radial gradient glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] overflow-hidden"
        aria-hidden="true"
      >
        <div className="mx-auto h-full max-w-7xl bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(28,107,71,0.08),transparent)]" />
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
          <span className="text-fg font-medium">Privacy Policy</span>
        </nav>

        {/* Page Header */}
        <header className="border-b border-line pb-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="num text-[11px] font-bold tracking-[0.18em] text-ok uppercase">
              SIH26236
            </span>
            <span className="text-line-strong">·</span>
            <Tag tone="fg">DATA PRIVACY</Tag>
            <span className="text-line-strong">·</span>
            <span className="text-xs text-fg-subtle">Version 2.4 · September 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-fg text-balance">
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-fg-muted text-balance">
            We believe packaging calculations belong to the engineer who computed them. Packaging Advisor
            is built on a privacy-first foundation: zero third-party advertising trackers, ephemeral mathematical
            processing, and transparent data minimization.
          </p>

          {/* Quick Summary Highlights */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-ok font-semibold text-xs mb-1.5">
                <ShieldCheck size={15} />
                <span>Zero Tracking Pixels</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                No Google Analytics tracking tags, Facebook pixels, or marketing beacons. Your formulation queries are never monetized.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-accent font-semibold text-xs mb-1.5">
                <Activity size={15} />
                <span>Deterministic Processing</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                Storage isotherms, WVTR/OTR limits, and polymer candidate matrices are computed directly without selling proprietary recipe data.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 text-fg font-semibold text-xs mb-1.5">
                <Lock size={15} />
                <span>DPDPA & GDPR Aligned</span>
              </div>
              <p className="text-[12px] leading-relaxed text-fg-muted">
                Constructed in alignment with India’s Digital Personal Data Protection Act 2023 and European GDPR principles.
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
                Policy Sections
              </p>
              <nav className="flex flex-col space-y-1.5 text-xs">
                {SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="py-1.5 px-2.5 rounded-lg text-fg-muted hover:text-ok hover:bg-surface-2 transition flex items-center justify-between group"
                  >
                    <span className="truncate">{sec.title}</span>
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-ok shrink-0" />
                  </a>
                ))}
              </nav>

              <div className="pt-3 border-t border-line text-[11px] text-fg-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span>Terms of Service:</span>
                  <Link href="/terms" className="text-accent hover:underline font-medium">
                    Read Terms →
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
            <section id="collection" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">01</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Information We Collect
                </h2>
              </div>
              <p>
                We adhere to strict data minimization. The categories of information we collect depend on how you interact
                with the platform:
              </p>
              <div className="space-y-3 pt-1">
                <div className="rounded-xl border border-line bg-surface p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold text-fg">1.1 Authenticated Account Credentials</h3>
                  <p className="text-xs text-fg-muted">
                    When registering via email, Google OAuth, or GitHub OAuth, we record your email address, primary display name,
                    and unique Firebase user identifier (UID). Passwords are never handled or stored in plaintext; hashing and salt
                    are managed by Google Identity Platform.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold text-fg">1.2 Simulation & Packaging Inputs</h3>
                  <p className="text-xs text-fg-muted">
                    Parameters you supply into the calculation wizard—such as commodity selection, mass in grams, relative
                    humidity, temperature, surface area, and target shelf life—are used in-memory to compute barrier envelopes.
                    For authenticated users, these may be saved to your private calculation history in your dashboard.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold text-fg">1.3 Guest Demo Mode</h3>
                  <p className="text-xs text-fg-muted">
                    When accessing the demo as a guest, no personally identifiable information (PII) is requested or stored.
                    Calculation inputs remain in your browser’s local storage.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold text-fg">1.4 Ephemeral Server Diagnostics</h3>
                  <p className="text-xs text-fg-muted">
                    Standard web server logs capture incoming IP address, browser user-agent, timestamp, and requested route solely
                    for rate-limiting, error triage, and defending against automated abuse. Logs rotate and expire periodically.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section id="usage" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">02</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  How We Use Your Data
                </h2>
              </div>
              <p>
                We use collected information solely for genuine platform functionality:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                <li>
                  <strong className="text-fg">Executing Computations:</strong> Calculating WVTR, OTR, thickness targets, and multi-layer film candidate shortlists;
                </li>
                <li>
                  <strong className="text-fg">User Dashboard Persistence:</strong> Enabling authenticated engineers to retrieve previously saved packaging specifications;
                </li>
                <li>
                  <strong className="text-fg">Security & Protection:</strong> Enforcing rate-limiting to prevent algorithmic denial-of-service on public endpoints;
                </li>
                <li>
                  <strong className="text-fg">Localization:</strong> Remembering your chosen regional language (Hindi, Marathi, Bengali, Tamil, etc.) across visits.
                </li>
              </ul>
              <p className="text-xs font-medium text-fg">
                We do not sell, rent, license, or trade your personal data or formulation parameters to any third-party marketing brokers or AI training datasets.
              </p>
            </section>

            {/* Section 3 */}
            <section id="ephemeral-guarantee" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">03</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Ephemeral Calculation Guarantee
                </h2>
              </div>
              <p>
                Unlike large generative AI models that absorb prompts into general training corpuses, Packaging Advisor
                is a deterministic mathematical engine. All equations (Fickian diffusion, Michaelis-Menten enzyme respiration,
                Arrhenius temperature scaling) run directly against static empirical coefficients.
              </p>
              <div className="rounded-xl border border-line bg-surface p-4 flex items-start gap-3">
                <ShieldCheck size={18} className="text-ok shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-fg">Formulation Secrecy Preserved</p>
                  <p className="text-fg-muted leading-relaxed">
                    Food manufacturers and agri-producers frequently evaluate sensitive moisture-critical recipes. Your inputs
                    are treated as confidential engineering parameters and are never fed back into public datasets.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section id="cookies" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">04</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Cookies & Local Storage
                </h2>
              </div>
              <p>
                We use strictly functional storage mechanisms essential for the application to operate:
              </p>
              <div className="rounded-xl border border-line overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-2/80 border-b border-line text-fg font-semibold">
                    <tr>
                      <th className="p-3">Key / Cookie</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-fg-muted">
                    <tr>
                      <td className="p-3 font-mono font-medium text-fg">NEXT_LOCALE</td>
                      <td className="p-3">Cookie</td>
                      <td className="p-3">Remembers your selected interface language preference.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-medium text-fg">theme</td>
                      <td className="p-3">Local Storage</td>
                      <td className="p-3">Stores your light or dark mode theme selection.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-medium text-fg">firebase:authUser</td>
                      <td className="p-3">IndexedDB</td>
                      <td className="p-3">Maintains secure authenticated session token.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-medium text-fg">guest_demo_session</td>
                      <td className="p-3">Local Storage</td>
                      <td className="p-3">Maintains temporary demo wizard calculations during your visit.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs">
                We do not deploy marketing, advertising, cross-site, or canvas fingerprinting trackers.
              </p>
            </section>

            {/* Section 5 */}
            <section id="infrastructure" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">05</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Third-Party Infrastructure & Baseline Data
                </h2>
              </div>
              <p>
                To provide enterprise-grade reliability during evaluation, Packaging Advisor relies on trusted cloud partners:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                <li>
                  <strong className="text-fg">Firebase (Google Cloud Platform):</strong> Provides user authentication, identity token verification, and secure cloud database persistence. Data is protected under Google Cloud’s enterprise security guarantees.
                </li>
                <li>
                  <strong className="text-fg">Open Food Facts India:</strong> We utilize an open dataset baseline of 8,500+ Indian commercial food products (ODbL) to allow instant barcode & category benchmarking. Queries do not transmit personal identifiers to Open Food Facts.
                </li>
              </ul>
            </section>

            {/* Section 6 */}
            <section id="security" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">06</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Security & Encryption Standards
                </h2>
              </div>
              <p>
                We apply modern engineering best practices to protect your interactions:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Strict Transport Security (HTTPS with TLS 1.3) enforced on all web connections;</li>
                <li>Content Security Policy (CSP) and HTTP security headers preventing cross-site scripting (XSS);</li>
                <li>Authenticated access governed by scoped Firestore security rules ensuring users can only read/write their own records;</li>
                <li>Restricted API surface avoiding exposure of internal administrative endpoints.</li>
              </ul>
            </section>

            {/* Section 7 */}
            <section id="user-rights" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">07</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  User Rights & Data Deletion
                </h2>
              </div>
              <p>
                You retain complete control over your platform data:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                <li>
                  <strong className="text-fg">Right to Access & Export:</strong> You may view or download your historical calculations and specifications directly from your user dashboard;
                </li>
                <li>
                  <strong className="text-fg">Right to Erasure:</strong> You can clear your simulation records or request permanent deletion of your account and credentials;
                </li>
                <li>
                  <strong className="text-fg">Guest Reset:</strong> In guest mode, clearing your browser’s site data instantly purges all stored simulation parameters.
                </li>
              </ul>
            </section>

            {/* Section 8 */}
            <section id="compliance" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">08</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Regulatory Compliance (DPDPA 2023 & GDPR)
                </h2>
              </div>
              <p>
                As a project developed within the Indian national hackathon framework, Packaging Advisor adheres to the
                principles set forth in India’s Digital Personal Data Protection Act (DPDPA 2023), specifically:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Principle of Purpose Limitation (data used strictly for food packaging calculations);</li>
                <li>Principle of Data Minimization (only essential credentials requested);</li>
                <li>Principle of Storage Limitation (ephemeral guest sessions, user-controlled records);</li>
                <li>Respect for user consent and right to withdraw consent at any time.</li>
              </ul>
            </section>

            {/* Section 9 */}
            <section id="contact" className="scroll-mt-28 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="num text-xs font-bold text-ok">09</span>
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Contact & Inquiries
                </h2>
              </div>
              <p>
                If you have questions regarding this Privacy Policy, wish to exercise your data rights, or want to review
                the data architecture of problem statement SIH26236, please contact the development team through the
                official SIH repository channels.
              </p>
              <div className="rounded-xl border border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                <div>
                  <p className="text-xs font-semibold text-fg">Need to review operational terms?</p>
                  <p className="text-[11.5px] text-fg-muted mt-0.5">
                    Consult our scientific advisory conditions and empirical modeling bounds.
                  </p>
                </div>
                <Link
                  href="/terms"
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-fg text-xs font-semibold border border-line transition shrink-0"
                >
                  <span>View Terms of Service</span>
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
            <Link href="/terms" className="hover:text-accent transition font-medium">
              Terms of Service
            </Link>
            <span className="text-line-strong">·</span>
            <Link href="/login" className="hover:text-fg transition">
              Sign In
            </Link>
          </div>

          <a href="#main" className="hover:text-ok transition flex items-center gap-1">
            <span>Back to top</span>
            <span>↑</span>
          </a>
        </div>
      </Container>
    </div>
  );
}
