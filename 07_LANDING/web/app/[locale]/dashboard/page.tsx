"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
// Locale-aware navigation: the plain next/navigation router dropped the locale
// prefix, so signing out of /hi/dashboard landed on a /login that no longer exists.
import { Link, useRouter } from "@/i18n/routing";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "@/components/ui/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconShoppingBag,
  IconUserBolt,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { RecommendationWizard } from "@/components/dashboard/recommendation-wizard";

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const t = useTranslations("Dashboard.shell");
  const [open, setOpen] = useState(false);

  // Protected route check
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");

      return;
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-xs text-neutral-400 font-mono tracking-wide">
            {t("loadingSession")}
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    await logout();
    router.push("/login");
  };

  const links = [
    {
      label: t("dashboard"),
      href: "/dashboard",
      icon: (
        <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: t("market"),
      href: "/dashboard/market",
      icon: (
        <IconShoppingBag className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: t("profile"),
      href: "#",
      icon: (
        <IconUserBolt className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: t("settings"),
      href: "#",
      icon: (
        <IconSettings className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: t("logout"),
      href: "#logout",
      onClick: handleLogout,
      icon: (
        <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
  ];

  const userAvatar =
    user.photoURL || "https://assets.aceternity.com/manu.png";
  const userDisplayName =
    user.displayName || user.email?.split("@")[0] || t("evaluator");

  return (
    <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex items-center justify-center p-2 sm:p-4 overflow-hidden select-none">
      <div
        className={cn(
          "w-full h-full flex flex-col md:flex-row overflow-hidden rounded-xl border border-neutral-800 bg-[#121212] shadow-2xl"
        )}
      >
        {/* Aceternity Sidebar */}
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="justify-between gap-10 bg-[#141414] border-r border-neutral-800/80">
            <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
              <BrandLogo />
              <div className="mt-8 flex flex-col gap-1.5">
                {links.map((link, idx) => (
                  <SidebarLink key={idx} link={link} />
                ))}
              </div>
            </div>
            <div>
              <SidebarLink
                link={{
                  label: userDisplayName,
                  href: "#",
                  icon: (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={userAvatar}
                      className="h-7 w-7 shrink-0 rounded-full object-cover border border-neutral-700/60"
                      width={50}
                      height={50}
                      alt=""
                    />
                  ),
                }}
              />
            </div>
          </SidebarBody>
        </Sidebar>

        {/* Recommendation wizard — the pane's working content (kept over
            dashboard-view in the merge; the approved UX).

            The dark scope sits on the pane itself, not on an inner wrapper: the
            wizard is no longer a panel, so its fields have to read against the
            pane background instead of against a card floating on a lighter one. */}
        <main
          className="dark min-w-0 flex-1 h-full overflow-y-auto overflow-x-hidden bg-bg text-fg"
          style={{ colorScheme: "dark" }}
        >
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
            <RecommendationWizard />
          </div>
        </main>
      </div>
    </div>
  );
}

const BrandLogo = () => {
  const { open, animate } = useSidebar();
  const t = useTranslations("Nav");
  return (
    <Link
      href="/"
      className="relative z-20 flex items-center py-1 group focus-visible:outline-none"
      aria-label={t("homeAriaLabel")}
    >
      <BrandLockup
        textVisible={animate ? open : true}
        animateText={animate}
        textClassName="text-white"
      />
    </Link>
  );
};
