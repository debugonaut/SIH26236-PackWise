"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "@/components/ui/icon";
import { ENTER, FLUID } from "@/components/ui/reveal";

type Item = { id?: string; q: React.ReactNode; a: React.ReactNode };

export function Accordion({
  items,
  className,
  defaultOpen = -1,
  size = "md",
}: {
  items: Item[];
  className?: string;
  defaultOpen?: number;
  size?: "sm" | "md";
}) {
  const [open, setOpen] = React.useState<number>(defaultOpen);
  const reduced = useReducedMotion();

  return (
    <div className={cn("divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.id ?? index}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : index)}
              aria-expanded={isOpen}
              className={cn(
                "group/acc flex w-full items-start justify-between gap-6 text-left transition-colors duration-200 hover:bg-fg/[0.03]",
                size === "md" ? "px-5 py-5 sm:px-6" : "px-5 py-4",
              )}
            >
              <span
                className={cn(
                  "font-medium",
                  size === "md" ? "text-base sm:text-lg" : "text-sm sm:text-base",
                  isOpen ? "text-fg" : "text-fg-muted group-hover/acc:text-fg",
                )}
              >
                {item.q}
              </span>
              <span
                className={cn(
                  "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line text-fg-muted transition-[transform,color,border-color] duration-300 ease-enter group-hover/acc:border-line-strong group-hover/acc:text-fg",
                  isOpen && "rotate-180 border-line-strong text-fg",
                )}
              >
                <ChevronDown />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.42, ease: FLUID }}
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      "text-sm leading-relaxed text-fg-muted sm:text-base",
                      size === "md" ? "px-5 pb-6 sm:px-6" : "px-5 pb-5",
                    )}
                  >
                    {item.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
