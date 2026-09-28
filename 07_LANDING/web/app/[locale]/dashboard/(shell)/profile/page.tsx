"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/providers/auth-provider";
import { CircleCheck, ShieldAlert, XCircle } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   /dashboard/profile — who this session belongs to.

   Deliberately not a settings form: PackWise stores no user record of its own,
   so everything here is read live from Firebase Authentication. Editing is
   Firebase's business (its own flows do that), and pretending otherwise would
   mean showing fields that write nowhere.
--------------------------------------------------------------------------- */

const PROVIDER_KEYS: Record<string, string> = {
  password: "providerPassword",
  "google.com": "providerGoogle",
  "github.com": "providerGithub",
  anonymous: "providerGuest",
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
  const t = useTranslations("Dashboard.profile");
  const [signingOut, setSigningOut] = React.useState(false);

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <p className="text-[13px] text-fg-muted">{t("loading")}</p>
      </div>
    );
  }

  const name = user.displayName || user.email?.split("@")[0] || t("guestName");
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
          {t("eyebrow")}
        </p>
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
            <p className="truncate text-[12.5px] text-fg-muted">{user.email ?? t("noEmail")}</p>
          </div>
        </div>
      </header>

      <Section title={t("identity")} note={t("identityNote")}>
        <Row label={t("displayName")} value={user.displayName ?? "—"} />
        <Row label={t("email")} value={user.email ?? "—"} />
        <Row
          label={t("emailVerified")}
          value={
            user.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 text-ok">
                <CircleCheck size={13} strokeWidth={2} />
                {t("verified")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-refuse">
                <XCircle size={13} strokeWidth={2} />
                {t("notVerified")}
              </span>
            )
          }
        />
        <Row
          label={t("signInMethod")}
          value={
            providers.length
              ? providers.map((id) => t(PROVIDER_KEYS[id] ?? id)).join(", ")
              : t("unknown")
          }
        />
        <Row
          label={t("userId")}
          value={<span className="select-all tabular-nums text-[11.5px]">{user.uid}</span>}
        />
      </Section>

      <Section title={t("session")}>
        <Row label={t("accountCreated")} value={created ?? "—"} />
        <Row label={t("lastSignIn")} value={lastSignIn ?? "—"} />
      </Section>

      {user.isAnonymous ? (
        <p className="flex items-start gap-2 rounded-xl border border-refuse/40 bg-refuse-soft p-3.5 text-[12px] leading-relaxed text-fg-muted">
          <ShieldAlert size={15} strokeWidth={1.8} className="mt-0.5 shrink-0 text-refuse" />
          <span>{t("guestWarning")}</span>
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg disabled:opacity-50"
        >
          {signingOut ? t("signingOut") : t("signOut")}
        </button>
        <span className="text-[11.5px] text-fg-subtle">{t("signOutNote")}</span>
      </div>
    </div>
  );
}
