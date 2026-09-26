"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Layers } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { project, sectionsList } from "@/lib/content";
import { ENTER, FLUID } from "@/components/ui/reveal";

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const [condensed, setCondensed] = React.useState(false);
  const [active, setActive] = React.useState<string>("");
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setCondensed(latest > 20);
  });

  React.useEffect(() => {
    const nodes = sectionsList
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-32% 0px -56% 0px", threshold: [0.05, 0.25, 0.5] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-90">
        <div
          className={cn(
            "transition-[background-color,border-color,backdrop-filter,box-shadow] duration-400 ease-fluid",
            condensed
              ? "border-b border-line bg-bg/90 backdrop-blur-2xl backdrop-saturate-150"
              : "border-b border-transparent bg-transparent",
          )}
        >
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-5 sm:px-8 lg:h-18">
            <a
              href="#top"
              className="group/brand flex shrink-0 items-center gap-2.5"
              aria-label={`${project.name} home`}
            >
              <span className="grid size-8 place-items-center rounded-md bg-accent text-accent-fg transition-transform duration-500 ease-fluid group-hover/brand:rotate-[-8deg]">
                <Layers size={16} strokeWidth={1.8} />
              </span>
              <span className="flex items-baseline gap-2">
                <span className="tag font-semibold text-fg">Packaging Advisor</span>
                <span className="tag hidden text-fg-subtle sm:inline">{project.id}</span>
              </span>
            </a>

            <nav aria-label="Sections" className="mx-auto hidden items-center gap-1 lg:flex">
              {sectionsList.map((section) => {
                const isActive = active === section.id;
                return (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className={cn(
                      "tag relative rounded-md px-2.5 py-2 whitespace-nowrap transition-colors duration-200",
                      isActive ? "text-accent" : "text-fg-muted hover:text-fg",
                    )}
                  >
                    {section.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 34 }
                        }
                        className="absolute inset-x-1.5 -bottom-0.5 h-px bg-accent"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <ThemeToggle className="hidden sm:inline-flex" />
              <Button href="#example" size="sm" className="hidden md:inline-flex">
                Try an example
              </Button>
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="relative grid size-9 shrink-0 place-items-center rounded-md border border-line-strong bg-surface lg:hidden"
              >
                <span className="relative block size-4">
                  {[0, 1, 2].map((line) => (
                    <motion.span
                      key={line}
                      className="absolute left-0 h-[1.5px] w-4 rounded-full bg-fg"
                      animate={
                        open
                          ? line === 0
                            ? { top: 7, rotate: 45 }
                            : line === 1
                              ? { top: 7, opacity: 0 }
                              : { top: 7, rotate: -45 }
                          : { top: line * 7, rotate: 0, opacity: 1 }
                      }
                      transition={{ duration: 0.42, ease: ENTER }}
                      style={{ top: line * 7 }}
                    />
                  ))}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: ENTER }}
            className="fixed inset-0 z-80 lg:hidden"
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute inset-0 cursor-default bg-bg/95 backdrop-blur-3xl backdrop-saturate-150"
            />
            <motion.div
              initial={{ y: -16 }}
              animate={{ y: 0 }}
              exit={{ y: -16 }}
              transition={{ duration: 0.5, ease: FLUID }}
              className="relative flex h-full flex-col justify-center px-6 pt-20 pb-10"
            >
              <nav className="flex flex-col">
                {sectionsList.map((section, index) => (
                  <motion.a
                    key={section.id}
                    href={`#${section.id}`}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: FLUID, delay: 0.05 + index * 0.05 }}
                    className="flex items-baseline justify-between border-b border-line py-4"
                  >
                    <span className="display text-2xl text-fg">{section.label}</span>
                    <span className="num text-xs text-fg-subtle">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </motion.a>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: FLUID, delay: 0.05 + sectionsList.length * 0.05 }}
                className="mt-8 flex flex-col gap-4"
              >
                <ThemeToggle className="self-start" />
                <Button href="#example" size="lg" full showArrow onClick={() => setOpen(false)}>
                  Try an example
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
