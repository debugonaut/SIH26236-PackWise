"use client";

import * as React from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { CircleCheck, ShieldAlert, XCircle } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   /dashboard/profile — who this session belongs to.

   Deliberately not a settings form: PackWise stores no user record of its own,
   so everything here is read live from Firebase Authentication. Editing is
   Firebase's business (its own flows do that), and pretending otherwise would
   mean showing fields that write nowhere.
--------------------------------------------------------------------------- */

const PROVIDER_LABELS: Record<string, string> = {
  password: "Email and password",
  "google.com": "Google",
  "github.com": "GitHub",
  anonymous: "Guest session",
};

function stamp(value: string | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toLocaleString();
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/60 py-2 last:border-b-0">
      <span className="text-[12px] text-fg-subtle">{label}</span>
      <span className="min-w-0 text-right text-[12.5px] font-medium text-fg">{value}</span>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-line bg-surface-2/60 p-4">
      <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
      {note ? <p className="text-[11.5px] leading-relaxed text-fg-subtle">{note}</p> : null}
      <div className="mt-1 flex flex-col">{children}</div>
    </section>
  );
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = React.useState(false);

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <p className="text-[13px] text-fg-muted">Loading the session…</p>
      </div>
    );
  }

  const name = user.displayName || user.email?.split("@")[0] || "Guest Evaluator";
  const providers = user.providerData
    .map((entry) => entry.providerId)
    .filter((id, index, all) => id && all.indexOf(id) === index);
  const created = stamp(user.metadata.creationTime);
  const lastSignIn = stamp(user.metadata.lastSignInTime);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">Account</p>
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.photoURL || "https://assets.aceternity.com/manu.png"}
            alt=""
            width={56}
            height={56}
            className="size-14 shrink-0 rounded-full border border-line object-cover"
          />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-fg">{name}</h1>
            <p className="truncate text-[12.5px] text-fg-muted">{user.email ?? "No email on this account"}</p>
          </div>
        </div>
      </header>

      <Section
        title="Identity"
        note="Read live from Firebase Authentication. PackWise keeps no profile record of its own."
      >
        <Row label="Display name" value={user.displayName ?? "—"} />
        <Row label="Email" value={user.email ?? "—"} />
        <Row
          label="Email verified"
          value={
            user.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 text-ok">
                <CircleCheck size={13} strokeWidth={2} />
                verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-refuse">
                <XCircle size={13} strokeWidth={2} />
                not verified
              </span>
            )
          }
        />
        <Row
          label="Sign-in method"
          value={
            providers.length
              ? providers.map((id) => PROVIDER_LABELS[id] ?? id).join(", ")
              : "unknown"
          }
        />
        <Row
          label="User ID"
          value={<span className="select-all tabular-nums text-[11.5px]">{user.uid}</span>}
        />
      </Section>

      <Section title="Session">
        <Row label="Account created" value={created ?? "—"} />
        <Row label="Last sign-in" value={lastSignIn ?? "—"} />
      </Section>

      {user.isAnonymous ? (
        <p className="flex items-start gap-2 rounded-xl border border-refuse/40 bg-refuse-soft p-3.5 text-[12px] leading-relaxed text-fg-muted">
          <ShieldAlert size={15} strokeWidth={1.8} className="mt-0.5 shrink-0 text-refuse" />
          <span>
            This is a guest session. It carries no email and cannot be recovered on another device —
            everything tied to it disappears when you sign out.
          </span>
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg disabled:opacity-50"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
        <span className="text-[11.5px] text-fg-subtle">
          Signing out returns you to the login page.
        </span>
      </div>
    </div>
  );
}
