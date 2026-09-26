"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Card, Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";
import { Droplets, Leaf, Microscope, Package, Thermometer, Wind } from "@/components/ui/icon";
import { problem } from "@/lib/content";

const failureIcons = [Droplets, Wind, Microscope, Package, Leaf, Thermometer];

export function Problem() {
  return (
    <Section id="problem">
      <SectionHeading
        eyebrow="01 · The problem"
        title={problem.heading}
        lede={problem.lede}
      />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="flex flex-col gap-4">
          {problem.quotes.map((quote, index) => (
            <Reveal key={`${quote.source}-${index}`} delay={index * 0.12}>
              <figure className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-7">
                <motion.span
                  aria-hidden
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, margin: "-15%" }}
                  transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1], delay: 0.15 }}
                  className="absolute top-0 left-0 h-full w-0.5 origin-top bg-accent"
                />
                <blockquote className="text-base leading-relaxed text-fg sm:text-lg">
                  &ldquo;{quote.text}&rdquo;
                </blockquote>
                <figcaption className="num mt-4 text-[11px] tracking-[0.14em] text-fg-subtle uppercase">
                  {quote.source}, quoted directly
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Parallax speed={22}>
          <Reveal delay={0.15}>
            <Card className="border-line-strong bg-surface-2">
              <h3 className="text-base font-semibold text-fg sm:text-lg">
                {problem.mechanism.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                {problem.mechanism.body}
              </p>
              <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed font-medium text-fg">
                {problem.mechanism.punchline}
              </p>
            </Card>
          </Reveal>
        </Parallax>
      </div>

      <div className="mt-16">
        <Reveal>
          <p className="num text-[11px] tracking-[0.16em] text-fg-subtle uppercase">
            What goes wrong when the film is wrong
          </p>
        </Reveal>
        <Stagger className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {problem.failureModes.map((mode, index) => {
            const Icon = failureIcons[index % failureIcons.length];
            return (
              <StaggerItem key={mode.name} className="bg-surface">
                <div className="group/fm flex h-full items-start gap-3 p-5 transition-colors duration-300 hover:bg-surface-2">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-fg-muted transition-[color,border-color,transform] duration-400 ease-fluid group-hover/fm:scale-105 group-hover/fm:border-line-strong group-hover/fm:text-accent">
                    <Icon size={14} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{mode.name}</p>
                    <p className="mt-1 text-[13px] leading-snug text-fg-subtle">{mode.plain}</p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>

      <Container className="px-0">
        <Reveal delay={0.2}>
          <p className="mt-8 text-[13px] text-fg-subtle">
            These six failure modes are the problem statement&rsquo;s own list, mapped one to one
            onto the constraints the system checks.
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
