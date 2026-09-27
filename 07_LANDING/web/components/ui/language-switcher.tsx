"use client";

import * as React from "react";
import { useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Globe } from "@/components/ui/icon";

/* --------------------------------------------------------------------------- */
/* Languages                                                                   */
/*                                                                             */
/* Names are written in their own script (the convention language pickers on   */
/* Indian government sites follow): a reader who needs Bengali can find বাংলা  */
/* without having to read English first. The code is secondary information.    */
/* --------------------------------------------------------------------------- */

const LANGUAGES = [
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

/**
 * The language picker.
 *
 * behaviour:
 *  - shows the current locale's own name (the native <select> it replaces used
 *    to say "🌐 Lang" even after a language was picked);
 *  - switches locale through next-intl's router, so the page, its messages and
 *    the URL prefix all move together;
 *  - closes on outside click and Escape, returns focus to the trigger, and is
 *    fully keyboard navigable.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const current = LANGUAGES.find((lang) => lang.code === locale) ?? LANGUAGES[0];

  const switchTo = (nextLocale: string) => {
    setOpen(false);
    if (nextLocale === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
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
        aria-label={t("langLabel")}
        className={cn(
          "inline-flex h-9 cursor-pointer select-none items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[13px] font-medium text-fg",
          "transition-[color,border-color,background-color] duration-200 hover:border-line-strong hover:bg-surface-2 hover:text-accent",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          (open || isPending) && "border-line-strong bg-surface-2 text-accent",
          isPending && "opacity-60",
        )}
      >
        <Globe size={15} className="shrink-0" />
        <span className="max-w-[5.5rem] truncate">{current.name}</span>
        <ChevronDown
          size={13}
          className={cn("shrink-0 text-fg-subtle transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t("langLabel")}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={onMenuKeyDown}
            className="absolute right-0 top-full z-50 mt-2 max-h-[min(21rem,60vh)] w-44 origin-top-right overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-xl"
          >
            {LANGUAGES.map((lang) => {
              const isActive = lang.code === locale;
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
