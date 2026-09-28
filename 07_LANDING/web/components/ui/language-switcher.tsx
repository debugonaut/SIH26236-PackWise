"use client";

import * as React from "react";
import { useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Translator } from "@/components/ui/icon";

/* --------------------------------------------------------------------------- */
/* Languages                                                                   */
/*                                                                             */
/* Names are written in their own script (the convention language pickers on   */
/* Indian government sites follow): a reader who needs Bengali can find বাংলা  */
/* without having to read English first. The code is secondary information.    */
/* --------------------------------------------------------------------------- */

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी" },
  { code: "bn", name: "বাংলা" },
  { code: "te", name: "తెలుగు" },
  { code: "mr", name: "मराठी" },
  { code: "ta", name: "தமிழ்" },
  { code: "gu", name: "ગુજરાતી" },
  { code: "kn", name: "ಕನ್ನಡ" },
  { code: "ml", name: "മലയാളം" },
  { code: "pa", name: "ਪੰਜਾਬੀ" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

/**
 * The language picker component.
 *
 * Uses a translator SVG icon instead of a globe icon.
 * Features:
 *  - displays the translator SVG icon and current language;
 *  - switches locale with URL prefix updating when localized, plus cookie/storage persistence;
 *  - animated dropdown listbox with smooth motion, keyboard navigation, and outside-click dismissal.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const [isPending, startTransition] = useTransition();

  // Detect current locale from URL path e.g. /hi/login -> 'hi', or /mr -> 'mr'
  const pathLocaleMatch = pathname.match(/^\/([a-z]{2})(?:\/|$)/);
  const detectedLocale = pathLocaleMatch ? pathLocaleMatch[1] : null;

  const [selectedLocale, setSelectedLocale] = React.useState<string>(detectedLocale || "en");
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (detectedLocale && detectedLocale !== selectedLocale) {
      setSelectedLocale(detectedLocale);
    } else if (!detectedLocale && typeof window !== "undefined") {
      const stored = localStorage.getItem("packwise-locale");
      if (stored && LANGUAGES.some((l) => l.code === stored)) {
        setSelectedLocale(stored);
      }
    }
  }, [detectedLocale, selectedLocale]);

  const current = LANGUAGES.find((lang) => lang.code === selectedLocale) ?? LANGUAGES[0];

  const switchTo = (nextLocale: string) => {
    setOpen(false);
    if (nextLocale === selectedLocale) return;

    setSelectedLocale(nextLocale);
    if (typeof window !== "undefined") {
      localStorage.setItem("packwise-locale", nextLocale);
      document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    }

    startTransition(() => {
      if (pathLocaleMatch) {
        const remaining = pathname.replace(/^\/[a-z]{2}/, "") || "/";
        router.replace(`/${nextLocale}${remaining === "/" ? "" : remaining}`);
      }
    });
  };

  /* Close on outside click. */
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onTriggerKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  };

  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        className={cn(
          "inline-flex h-9 sm:h-10 cursor-pointer select-none items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[12.5px] sm:text-[13px] font-medium text-fg",
          "transition-[color,border-color,background-color] duration-200 hover:border-line-strong hover:bg-surface-2 hover:text-accent",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          (open || isPending) && "border-line-strong bg-surface-2 text-accent",
          isPending && "opacity-60",
        )}
      >
        <Translator size={15} className="shrink-0" />
        <span className="hidden sm:inline max-w-[5.5rem] truncate">{current.name}</span>
        <span className="sm:hidden text-[11px] uppercase font-semibold">{current.code}</span>
        <ChevronDown
          size={13}
          className={cn("shrink-0 text-fg-subtle transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Languages"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={onMenuKeyDown}
            className="absolute right-0 top-full z-50 mt-2 max-h-[min(21rem,60vh)] w-44 origin-top-right overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-xl"
          >
            {LANGUAGES.map((lang) => {
              const isActive = lang.code === selectedLocale;
              return (
                <li key={lang.code} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => switchTo(lang.code)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors duration-150",
                      isActive
                        ? "bg-accent-soft font-semibold text-accent"
                        : "text-fg-muted hover:bg-surface-2 hover:text-fg",
                    )}
                  >
                    <span className="min-w-0 truncate">{lang.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="num text-[10px] uppercase tracking-wider text-fg-subtle">
                        {lang.code}
                      </span>
                      {isActive && <Check size={13} strokeWidth={2.2} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
