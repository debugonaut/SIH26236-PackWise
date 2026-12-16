"use client";

import * as React from "react";
import { useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Translator } from "@/components/ui/icon";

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
 * The two places the picker has to live.
 *
 * The marketing site and the auth view sit on the light surface scale, so the
 * default `surface`/`line` tokens are correct there. The signed-in workspace is
 * a fixed dark slab (#141414 rail, #121212 pane) that deliberately does not
 * follow the theme toggle — a control reading from the theme tokens would be
 * near-white on it — so it asks for the `dark` variant instead.
 */
const TONES = {
  light: {
    trigger:
      "border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2 hover:text-accent",
    triggerOpen: "border-line-strong bg-surface-2 text-accent",
    chevron: "text-fg-subtle",
    menu: "border-line bg-surface shadow-xl",
    itemIdle: "text-fg-muted hover:bg-surface-2 hover:text-fg",
    itemActive: "bg-accent-soft font-semibold text-accent",
    code: "text-fg-subtle",
  },
  dark: {
    trigger:
      "border-white/12 bg-white/[0.05] text-neutral-200 hover:border-white/25 hover:bg-white/10 hover:text-white",
    triggerOpen: "border-white/25 bg-white/10 text-white",
    chevron: "text-neutral-500",
    menu: "border-white/12 bg-[#1b1b1b] shadow-2xl shadow-black/50",
    itemIdle: "text-neutral-400 hover:bg-white/[0.07] hover:text-white",
    itemActive: "bg-white/10 font-semibold text-white",
    code: "text-neutral-500",
  },
} as const;

export type LanguageSwitcherProps = {
  className?: string;
  /** Surface the control is drawn on. Defaults to the light marketing chrome. */
  variant?: keyof typeof TONES;
  /** Icon-only trigger, for the collapsed 68px dashboard rail. */
  compact?: boolean;
  /** Which way the list opens. The rail's control sits at the bottom of the rail. */
  placement?: "down" | "up";
  /** Edge the list is anchored to. */
  align?: "start" | "end";
};

/**
 * The language picker.
 *
 * behaviour:
 *  - shows the current locale's own name with a translator SVG icon;
 *  - switches locale through next-intl's router, so the page, its messages and
 *    the URL prefix all move together — the reader stays on the page they were
 *    reading, in the language they picked;
 *  - closes on outside click and Escape, returns focus to the trigger, and is
 *    fully keyboard navigable.
 */
export function LanguageSwitcher({
  className,
  variant = "light",
  compact = false,
  placement = "down",
  align = "end",
}: LanguageSwitcherProps) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const current = LANGUAGES.find((lang) => lang.code === locale) ?? LANGUAGES[0];
  const tone = TONES[variant];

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
        aria-label={compact ? `${t("langLabel")}: ${current.name}` : t("langLabel")}
        title={compact ? current.name : undefined}
        className={cn(
          "inline-flex h-9 cursor-pointer select-none items-center rounded-lg border text-[13px] font-medium",
          "transition-[color,border-color,background-color] duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          compact ? "w-9 justify-center gap-0 px-0" : "gap-1.5 px-2.5",
          tone.trigger,
          (open || isPending) && tone.triggerOpen,
          isPending && "opacity-60",
        )}
      >
        <Translator size={15} className="shrink-0" />
        {!compact && (
          <>
            <span className="max-w-[5.5rem] truncate">{current.name}</span>
            <ChevronDown
              size={13}
              className={cn(
                "shrink-0 transition-transform duration-200",
                tone.chevron,
                open && "rotate-180",
              )}
            />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t("langLabel")}
            initial={{ opacity: 0, y: placement === "up" ? 4 : -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: placement === "up" ? 4 : -4,
              scale: 0.98,
              transition: { duration: 0.12 },
            }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={onMenuKeyDown}
            data-lenis-prevent
            className={cn(
              "absolute z-50 max-h-[min(21rem,60vh)] w-44 overflow-y-auto rounded-xl border p-1",
              tone.menu,
              align === "end" ? "right-0" : "left-0",
              placement === "up" ? "bottom-full mb-2" : "top-full mt-2",
              align === "end" ? "origin-top-right" : "origin-top-left",
            )}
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
                      isActive ? tone.itemActive : tone.itemIdle,
                    )}
                  >
                    <span className="min-w-0 truncate">{lang.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className={cn("num text-[10px] uppercase tracking-wider", tone.code)}>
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
