"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { usePathname as useLocalePathname } from "@/i18n/routing";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocalePrefix, withLocale } from "@/lib/use-locale-prefix";

export type ScrollNavLink = { label: string; href: string };

export type MorphingScrollNavbarProps = {
  brand?: ReactNode;
  links?: ScrollNavLink[];
  githubUrl?: string;
  socialUrl?: string;
  actionSlot?: ReactNode;
};

const DEFAULT_LINKS: ScrollNavLink[] = [
  { label: "Problem", href: "#problem" },
  { label: "How it works", href: "#how" },
  { label: "Example", href: "#example" },
  { label: "Evidence", href: "#evidence" },
  { label: "Limits", href: "#limits" },
  { label: "Questions", href: "#questions" },
];

export function MorphingScrollNavbar({
  brand = (
    <>
      Packaging<span>Advisor</span>
    </>
  ),
  githubUrl: _githubUrl,
  socialUrl: _socialUrl,
  actionSlot,
}: Omit<MorphingScrollNavbarProps, "links">) {
  const { user } = useAuth();
  const t = useTranslations("Nav");
  
  const links: ScrollNavLink[] = [
    { label: t("problem"), href: "#problem" },
    { label: t("howItWorks"), href: "#how" },
    { label: t("example"), href: "#example" },
    { label: t("evidence"), href: "#evidence" },
    { label: t("limits"), href: "#limits" },
    { label: t("questions"), href: "#questions" },
  ];

  const [atTop, setAtTop] = useState(true);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [progress, setProgress] = useState(0);
  const [activeHref, setActiveHref] = useState(links[0]?.href ?? "");

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      setAtTop(y < 8);
      if (delta > 4) setDirection("down");
      else if (delta < -4) setDirection("up");

      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);

      const marker = y + window.innerHeight * 0.34;
      let next = links[0]?.href ?? "";
      for (const link of links) {
        if (!link.href.startsWith("#")) continue;
        const section = document.getElementById(link.href.slice(1));
        if (section && section.offsetTop <= marker) next = link.href;
      }
      setActiveHref(next);
      lastY = y;
      frame = 0;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [links]);

  const pathname = useLocalePathname();
  /**
   * Locale-aware hrefs: the locale prefix (/en, /hi, …) has to survive moving
   * between the landing page, the login view and the dashboard. `pathname`
   * from next-intl's navigation is already locale-stripped, so prefixing the
   * anchors with the current prefix keeps every link inside one locale.
   */
  const localePrefix = useLocalePrefix();
  const isHome = pathname === "/" || pathname === "";
  const isLoginPage = pathname === "/login";
  const localized = (href: string) => withLocale(localePrefix, href);
  const toSection = (hash: string) => (isHome ? hash : localized("/" + hash));

  const floating = !atTop;
  const compact = floating && direction === "down";

  return (
    <>
      <style>{STYLES}</style>
      <div className="msn-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <nav
        className={`msn-nav${floating ? " is-floating" : ""}${compact ? " is-compact" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="msn-shell">
          <a className="msn-brand" href={isHome ? "#top" : localized("/")} aria-label={t("backToHome")}>
            {brand}
          </a>
          <div className="msn-links">
            {links.map((link) => (
              <a
                aria-current={isHome && activeHref === link.href ? "location" : undefined}
                href={toSection(link.href)}
                key={link.href}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="msn-actions">
            {actionSlot}
            <a
              className="msn-button msn-demo"
              href={toSection("#calculator")}
            >
              <span>{t("tryDemo")}</span>
            </a>
            {user ? (
              <a
                className="msn-button msn-signin flex items-center gap-1.5"
                href={localized("/dashboard")}
              >
                <span className="size-1.5 rounded-full bg-white animate-pulse" />
                <span>{t("dashboard")}</span>
              </a>
            ) : isLoginPage ? (
              <a className="msn-button" href={localized("/")}>
                <span>{t("backToHome")}</span>
              </a>
            ) : (
              <a
                className="msn-button msn-signin"
                href={localized("/login")}
              >
                <span>{t("signIn")}</span>
              </a>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}

const STYLES = `
.msn-progress{--accent:#de2a1f;position:fixed;z-index:101;top:0;right:0;left:0;height:2px;background:linear-gradient(90deg,var(--accent),#ff6455);transform:scaleX(0);transform-origin:0 50%;will-change:transform}
.msn-nav{--paper:#f5f3ef;--surface:#fbfaf8;--ink:#1c120e;--muted:#6e655e;--line:#dedcd8;--accent:#de2a1f;position:fixed;z-index:100;top:0;right:0;left:0;display:flex;justify-content:center;padding:0 20px;pointer-events:none;font-family:var(--font-sans),"Google Sans",ui-sans-serif,system-ui,sans-serif;color:var(--ink)}
.dark .msn-nav{--paper:#171310;--surface:#201b17;--ink:#f6f4f0;--muted:#a79d95;--line:#2f2820;--accent:#ff4a3d}
.msn-nav *{box-sizing:border-box}.msn-nav a{color:inherit;text-decoration:none}.msn-shell{pointer-events:auto;display:flex;align-items:center;justify-content:space-between;gap:22px;width:100%;max-width:1180px;height:68px;margin-top:0;padding:0 12px 0 22px;border:1px solid transparent;border-radius:20px;background:transparent;transition:max-width .5s cubic-bezier(.34,1.32,.5,1),height .38s cubic-bezier(.34,1.2,.5,1),margin-top .38s ease,padding .38s ease,background-color .3s ease,border-color .3s ease,box-shadow .4s ease}
.msn-nav.is-floating .msn-shell{max-width:960px;height:58px;margin-top:12px;padding:0 10px 0 20px;border-color:color-mix(in srgb,var(--ink) 10%,transparent);background:color-mix(in srgb,var(--paper) 74%,transparent);-webkit-backdrop-filter:saturate(170%) blur(16px);backdrop-filter:saturate(170%) blur(16px);box-shadow:0 1px 0 color-mix(in srgb,#fff 56%,transparent) inset,0 14px 40px -20px color-mix(in srgb,var(--ink) 45%,transparent)}
.msn-nav.is-compact .msn-shell{max-width:560px;height:52px}.msn-brand{display:flex;align-items:center;flex:none;font-size:23px;font-weight:700;line-height:1;letter-spacing:-.03em;transition:font-size .38s cubic-bezier(.34,1.2,.5,1),transform .18s ease}.msn-brand .brand-wordmark>span{color:var(--accent);margin-left:2px}.msn-brand:hover{transform:translateY(-1px)}.msn-nav.is-compact .msn-brand{font-size:20px}
.msn-links{display:flex;gap:26px;max-width:640px;overflow:hidden;opacity:1;transition:max-width .45s cubic-bezier(.34,1.2,.5,1),opacity .28s ease,transform .3s ease,gap .35s ease}.msn-nav.is-compact .msn-links{max-width:0;gap:0;opacity:0;transform:translateY(-8px);pointer-events:none}.msn-links a{position:relative;color:var(--muted);font-size:14px;font-weight:500;white-space:nowrap;transition:color .15s ease}.msn-links a:after{content:"";position:absolute;right:0;bottom:-5px;left:0;height:2px;border-radius:2px;background:var(--accent);transform:scaleX(0);transform-origin:0 50%;transition:transform .28s cubic-bezier(.2,.7,.2,1)}.msn-links a:hover,.msn-links a[aria-current="location"]{color:var(--ink)}.msn-links a:hover:after,.msn-links a[aria-current="location"]:after{transform:scaleX(1)}
.msn-actions{display:flex;flex:none;align-items:center;gap:10px}.msn-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);font-size:13px;font-weight:600;white-space:nowrap;transition:height .38s ease,font-size .38s ease,padding .38s ease,background-color .18s ease,transform .18s ease,box-shadow .22s ease}.msn-button svg{width:16px;height:16px}.msn-button:hover{background:color-mix(in srgb,var(--surface) 80%,var(--paper));transform:translateY(-2px);box-shadow:0 10px 22px -17px color-mix(in srgb,var(--ink) 45%,transparent)}.msn-button:active{transform:translateY(0) scale(.97)}.msn-icon-button{width:40px;padding:0}.msn-nav.is-compact .msn-button{height:36px;padding:0 14px;font-size:12.5px}.msn-nav.is-compact .msn-icon-button{width:36px;padding:0}
.msn-button.msn-signin{background:var(--accent);color:#fff;border-color:var(--accent-deep,#a81c13);box-shadow:3px 3px 0 0 var(--accent-deep,#a81c13);font-weight:600}
.msn-button.msn-signin:hover{background:var(--accent);color:#fff;border-color:var(--accent-deep,#a81c13);transform:translate(1px,1px);box-shadow:2px 2px 0 0 var(--accent-deep,#a81c13)}
.msn-button.msn-signin:active{transform:translate(3px,3px);box-shadow:0 0 0 0 var(--accent-deep,#a81c13)}
.dark .msn-button.msn-signin{background:var(--accent);color:#fff;border-color:var(--accent-deep,#a81c13);box-shadow:3px 3px 0 0 rgba(0,0,0,0.5)}
.dark .msn-button.msn-signin:hover{background:color-mix(in srgb,var(--accent) 92%,white);box-shadow:2px 2px 0 0 rgba(0,0,0,0.5)}
@media(max-width:900px){.msn-links{display:none}.msn-nav.is-floating .msn-shell{max-width:680px}.msn-nav.is-compact .msn-shell{max-width:520px}}
@media(max-width:560px){
  .msn-nav{padding:0 12px}
  .msn-shell,.msn-nav.is-floating .msn-shell,.msn-nav.is-compact .msn-shell{gap:10px;height:56px;padding:0 6px 0 14px}
  .msn-nav.is-floating .msn-shell,.msn-nav.is-compact .msn-shell{height:50px}
  .msn-brand,.msn-nav.is-compact .msn-brand{font-size:20px}
  .msn-actions{gap:6px}
  .msn-button,.msn-nav.is-compact .msn-button{height:36px;padding:0 11px;font-size:12px}
  .msn-nav.is-floating .msn-button,.msn-nav.is-compact .msn-button{height:34px}
}
@media(max-width:440px){
  .msn-nav{padding:0 8px}
  .msn-shell,.msn-nav.is-floating .msn-shell,.msn-nav.is-compact .msn-shell{gap:8px;padding:0 4px 0 12px;height:52px}
  .msn-nav.is-floating .msn-shell,.msn-nav.is-compact .msn-shell{height:48px}
  .msn-brand,.msn-nav.is-compact .msn-brand{font-size:18px}
  .msn-demo{display:none}
  .msn-actions{gap:5px}
  .msn-button,.msn-nav.is-compact .msn-button{height:34px;padding:0 10px;font-size:11.5px}
}
@media(prefers-reduced-motion:reduce){.msn-nav *,.msn-shell,.msn-progress{transition-duration:.01ms!important}}
`;
