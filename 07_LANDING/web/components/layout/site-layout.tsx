"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ScrollProgress } from "@/components/effects/backdrop";
import { MorphingScrollNavbar } from "@/components/ui/morphing-scroll-navbar";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

/**
 * Routes that own their whole viewport and supply their own chrome. /login is the
 * auth view and /dashboard is the working tool: neither wants the landing page's
 * section-anchor navbar or its frame border.
 */
const STANDALONE_ROUTES = new Set(["/login", "/dashboard"]);

/**
 * SiteLayout controls top-level chrome.
 * On standalone routes like /login, it suppresses the floating landing-page navbar,
 * scroll progress, and frame border constraints so the auth view owns 100% of the viewport.
 */
export function SiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  
  // pathname includes the locale with next-intl, e.g. /en/login
  const isStandalone = /^\/([a-z]{2})\/login$/.test(pathname || "") || 
                       /^\/([a-z]{2})\/dashboard(\/.*)?$/.test(pathname || "") || 
                       pathname === "/login" || 
                       pathname?.startsWith("/dashboard");

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <>
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-200 focus:rounded-lg focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        {t("skipToContent")}
      </a>
      <MorphingScrollNavbar
        brand={<BrandLockup />}
        actionSlot={
          <div className="flex items-center gap-2 sm:gap-2.5">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        }
      />
      <div className="relative mx-auto w-full max-w-[1680px] px-0 pb-0 sm:px-3 lg:px-5 lg:pb-5">
        <div className="relative bg-bg sm:rounded-frame sm:border sm:border-line">
          <main id="main" className="relative">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
