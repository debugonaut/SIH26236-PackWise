import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}

export function Section({
  id,
  className,
  children,
  bleed,
  tone = "base",
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
  bleed?: boolean;
  tone?: "base" | "subtle" | "surface" | "contrast" | "accent-tint";
}) {
  const toneClasses = {
    base: "bg-transparent",
    subtle: "bg-bg-subtle/70 border-y border-line/60",
    surface: "bg-surface-2/60 border-y border-line/70",
    contrast: "bg-surface border-y border-line shadow-xs",
    "accent-tint": "section-glow-tint border-y border-accent-tint-border",
  }[tone];

  return (
    <section id={id} className={cn("relative scroll-mt-24 py-8 sm:py-11 lg:py-13 transition-colors", toneClasses, className)}>
      {bleed ? children : <Container>{children}</Container>}
    </section>
  );
}

/**
 * Section headings carry the reference's numbered bracketed eyebrow:
 *   01 ( The problem)
 * so the reader always knows where they are and what the section is about.
 */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const raw = typeof eyebrow === "string" ? eyebrow : "";
  const [step, label] = raw.includes("·") ? raw.split("·").map((part) => part.trim()) : ["", raw];

  return (
    <Reveal
      className={cn(
        "flex flex-col gap-2 sm:gap-2.5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <span className="flex items-center gap-2.5">
          {step ? (
            <span className="num text-[11px] font-bold tracking-[0.18em] text-accent uppercase">{step}</span>
          ) : null}
          <Tag tone="fg">{label}</Tag>
        </span>
      ) : null}
      <h2 className="max-w-3xl text-2xl font-bold tracking-[-0.025em] text-fg text-balance sm:text-3xl lg:text-[2.25rem] leading-[1.14]">
        {title}
      </h2>
      {lede ? <p className="max-w-xl text-xs leading-relaxed text-fg-muted text-balance sm:text-sm">{lede}</p> : null}
    </Reveal>
  );
}

/** Card surface: one hairline all the way round, generous corner. */
export function Card({
  className,
  children,
  interactive,
  hard,
}: {
  className?: string;
  children: React.ReactNode;
  interactive?: boolean;
  hard?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative rounded-card border border-line bg-surface p-5 sm:p-6",
        hard && "hard-shadow",
        interactive &&
          "transition-[transform,box-shadow,border-color] duration-300 ease-enter hover:-translate-y-0.5 hover:border-line-strong hover:hard-shadow",
        className,
      )}
    >
      {children}
    </div>
  );
}
