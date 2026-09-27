"use client";

import { useLocale } from "next-intl";

/**
 * The active locale as a URL path prefix, e.g. "/hi".
 *
 * next-intl is configured with its default prefix style, so every locale —
 * English included — lives under its own prefix. Links built with this helper
 * therefore stay inside the language the reader chose instead of falling back
 * to the default one; before this existed, the footer and hero "Sign in" links
 * pointed at a bare /login, which is not a route in this app at all.
 */
export function useLocalePrefix(): string {
  const locale = useLocale();
  return `/${locale}`;
}

/**
 * Prefix an in-site path with the active locale. In-page anchors (#example),
 * protocol-relative and external URLs are returned unchanged, because they are
 * already relative to the page the reader is on.
 */
export function withLocale(prefix: string, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  return `${prefix}${href}`;
}
