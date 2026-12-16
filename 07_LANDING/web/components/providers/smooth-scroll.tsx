"use client";

import * as React from "react";
import { usePathname as useRawPathname } from "next/navigation";
import { usePathname as useLocalePathname } from "@/i18n/routing";
import Lenis from "lenis";
import { useReducedMotion } from "motion/react";

function isStandaloneAppRoute(localePath: string | null, rawPath: string | null): boolean {
  const paths = [localePath ?? "", rawPath ?? ""];
  return paths.some((p) => {
    const clean = p.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
    return clean === "/login" || clean === "/dashboard" || clean.startsWith("/dashboard/");
  });
}

/**
 * Lenis gives the scroll-linked landing layers their weight while leaving
 * standalone viewport-owned app routes (/login, /dashboard*) and scrollable
 * dialogs/dropdowns on native scroll so nothing ever traps wheel events.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const reduceMotion = Boolean(reduced);
  const localePath = useLocalePathname();
  const rawPath = useRawPathname();
  const standalone = isStandaloneAppRoute(localePath, rawPath);
  const didInitialResetRef = React.useRef(false);

  React.useEffect(() => {
    // Never leave an orphaned modal overflow lock or Lenis classes when changing routes.
    if (document.body.style.overflow === "hidden" && !document.querySelector('[aria-modal="true"]')) {
      document.body.style.overflow = "";
    }

    if (standalone) {
      for (const cls of Array.from(document.documentElement.classList)) {
        if (cls === "lenis" || cls.startsWith("lenis-")) {
          document.documentElement.classList.remove(cls);
        }
      }
      return;
    }

    if (!didInitialResetRef.current) {
      didInitialResetRef.current = true;
      // Ensure fresh landing-page load starts cleanly at the top Hero section
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      window.scrollTo(0, 0);
    }

    if (reduceMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      allowNestedScroll: true,
      respectReducedMotion: true,
      easing: (t: number) => 1 - Math.pow(1 - t, 3.2),
      prevent: (node) =>
        Boolean(
          node.closest?.(
            '[role="dialog"], [aria-modal="true"], [data-lenis-prevent]',
          ),
        ),
      virtualScroll: () =>
        document.body.style.overflow !== "hidden" &&
        !document.querySelector('[aria-modal="true"]'),
    });

    const onLoad = () => lenis.resize();
    window.addEventListener("load", onLoad);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    // Let in-page anchors travel through Lenis rather than jumping.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -96, duration: 1.1 });
    };

    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("load", onLoad);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduceMotion, standalone, localePath]);

  return <>{children}</>;
}
