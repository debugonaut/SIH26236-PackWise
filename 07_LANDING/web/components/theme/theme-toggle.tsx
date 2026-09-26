"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Spin } from "@theme-toggles/react";
import "@theme-toggles/react/styles/spin.css";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme/theme-provider";
import { Check } from "@/components/ui/icon";

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

/**
 * Animated theme toggle component powered by toggles.dev/toggles/spin.
 * Transitions smoothly between sun and moon states with an animated spin.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  return (
    <div className={cn("inline-flex items-center", className)}>
      <Spin
        toggled={mounted ? isDark : false}
        onClick={() => setTheme(isDark ? "light" : "dark")}
        title={isDark ? "Switch to light theme" : "Switch to dark theme"}
        aria-label="Toggle theme"
        className="group/spin relative grid size-9 place-items-center rounded-lg border border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2 hover:text-accent transition-[color,border-color,background-color] duration-200 cursor-pointer text-xl"
      />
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
