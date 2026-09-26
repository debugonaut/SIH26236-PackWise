"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { GridBackdrop } from "@/components/effects/backdrop";
import { Package, ShieldAlert } from "@/components/ui/icon";
import { closing, project, sectionsList } from "@/lib/content";

export function Closing() {
  return (
    <section id="start" className="relative isolate overflow-hidden border-t border-line">
      <GridBackdrop size={48} />

      <Container className="relative py-24 sm:py-32">
        <Reveal>
          <p className="num text-[11px] tracking-[0.18em] text-accent uppercase">
            {project.id} · decision support
          </p>
          <h2 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-fg text-balance sm:text-4xl lg:text-5xl">
            {closing.heading}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
            {closing.lede}
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-9">
          <div className="flex flex-wrap gap-3">
            <Button href="#example" size="lg" showArrow>
              {closing.primary}
            </Button>
            <Button href="#refusal" size="lg" variant="outline" hover="draw">
              {closing.secondary}
            </Button>
          </div>
        </Reveal>
      </Container>

      <footer className="relative border-t border-line bg-bg-subtle">
        <Container className="py-14">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-full border border-line bg-surface text-accent">
                  <Package size={14} strokeWidth={1.6} />
                </span>
                <span className="flex flex-col leading-none">
                  <span className="text-[13px] font-semibold tracking-tight text-fg">
                    {project.name}
                  </span>
                  <span className="num text-[10px] tracking-[0.14em] text-fg-subtle uppercase">
                    {project.id}
                  </span>
                </span>
              </div>
              <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-fg-subtle">
                {project.tagline}
              </p>
            </div>

            <nav aria-label="Sections">
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">Sections</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {sectionsList.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group/link inline-flex items-center gap-1.5 text-[12.5px] text-fg-muted transition-colors duration-200 hover:text-fg"
                    >
                      <span className="h-px w-0 bg-accent transition-all duration-300 ease-fluid group-hover/link:w-3" />
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
                Standing note
              </p>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5">
                <ShieldAlert size={14} className="mt-0.5 shrink-0 text-refuse" />
                <p className="text-[11.5px] leading-relaxed text-fg-muted">
                  Values are published figures at the stated test conditions. They are not
                  measurements of your film. Validation is arithmetic reproduction, not physical
                  testing.
                </p>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="max-w-2xl text-[11px] leading-relaxed text-fg-subtle">
              {closing.footerNote}
            </p>
            <p className="num shrink-0 text-[11px] text-fg-subtle">
              Built against the supplied problem statement
            </p>
          </motion.div>
        </Container>
      </footer>
    </section>
  );
}
