"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme/theme-provider";
import { Check, Moon, Sun } from "@/components/ui/icon";

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

/**
 * hover.dev toggle family: a sliding thumb that travels between two labelled
 * positions. Both options stay visible, which matters when the audience is not
 * technical — nothing is hidden behind a state the user has to remember.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface-2 p-0.5",
        className,
      )}
    >
      {(
        [
          { mode: "light", Icon: Sun, label: "Light" },
          { mode: "dark", Icon: Moon, label: "Dark" },
        ] as const
      ).map(({ mode, Icon, label }) => {
        const active = theme === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setTheme(mode)}
            aria-pressed={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className="group/tog relative grid size-7 place-items-center rounded-md"
          >
            {active && (
              <motion.span
                layoutId="theme-thumb"
                transition={SPRING}
                className="absolute inset-0 rounded-md border border-accent/30 bg-accent-soft"
              />
            )}
            <span
              className={cn(
                "relative z-10 grid place-items-center transition-[color,transform] duration-300 ease-enter",
                active ? "text-accent" : "text-fg-subtle group-hover/tog:text-fg",
                active ? "rotate-0 scale-100" : "-rotate-45 scale-90",
              )}
            >
              <Icon size={15} strokeWidth={1.6} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** A hover.dev-style switch: the thumb overshoots slightly, then settles. */
export function Switch({
  checked,
  onChange,
  label,
  id,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: React.ReactNode;
  id: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <label
      htmlFor={id}
      className={cn(
        "group/sw inline-flex cursor-pointer items-center gap-3 text-sm text-fg-muted transition-colors hover:text-fg",
        className,
      )}
    >
      <span
        id={id}
        role="switch"
        tabIndex={0}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            onChange(!checked);
          }
        }}          className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-300",
          checked ? "border-accent/40 bg-accent-soft" : "border-line bg-surface-2",
        )}
      >
        <motion.span
          layout
          transition={reduced ? { duration: 0 } : SPRING}
          className={cn(
            "ml-0.5 grid size-4.5 place-items-center rounded-full transition-colors duration-300",
            checked ? "bg-accent text-accent-fg" : "bg-line-strong",
          )}
          style={{ marginLeft: checked ? "calc(100% - 1.125rem - 0.125rem)" : "0.125rem" }}
        >
          {checked ? <Check size={10} strokeWidth={2.4} /> : null}
        </motion.span>
      </span>
      <span>{label}</span>
    </label>
  );
}
