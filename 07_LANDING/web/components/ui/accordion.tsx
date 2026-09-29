"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Plus } from "@/components/ui/icon";
import { FLUID } from "@/components/ui/reveal";

type Item = { id?: string; q: React.ReactNode; a: React.ReactNode };

/*
 * FAQ accordion in the ScrollX-UI "frequently asked questions" style: bare
 * rows separated by hairlines (no card around them), a plus that becomes a
 * close mark when a row opens, the open question underlined, and the answer
 * set apart in a soft red-tinted panel so the opened state reads at a glance.
 * A hover leans red too, matching the page's accent story.
 */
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
    <div className={cn("divide-y divide-line", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.id ?? index}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : index)}
              aria-expanded={isOpen}
              className={cn(
                "group/acc flex w-full items-center justify-between gap-6 text-left transition-colors duration-200",
                size === "md" ? "py-5" : "py-4",
                isOpen ? "text-fg" : "text-fg-muted hover:text-error",
              )}
            >
              <span
                className={cn(
                  "font-medium tracking-tight",
                  size === "md" ? "text-base sm:text-lg" : "text-sm sm:text-base",
                  isOpen &&
                    "underline decoration-line-strong decoration-[1.5px] underline-offset-[6px]",
                )}
              >
                {item.q}
              </span>
              <span
                aria-hidden
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-fg-subtle transition-[transform,color] duration-300 ease-enter group-hover/acc:text-error",
                  isOpen && "rotate-45 text-fg",
                )}
              >
                <Plus size={15} />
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
                      "rounded-xl border border-error/15 bg-error-soft/60 px-4 text-sm leading-relaxed text-fg-muted sm:text-[15px]",
                      size === "md" ? "mb-5 py-4" : "mb-4 py-3.5",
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
