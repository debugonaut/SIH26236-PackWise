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
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
  bleed?: boolean;
}) {
  return (
    <section id={id} className={cn("relative scroll-mt-24 py-18 sm:py-24 lg:py-28", className)}>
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
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <span className="flex items-center gap-3">
          {step ? (
            <span className="num text-[11px] tracking-[0.16em] text-accent">{step}</span>
          ) : null}
          <Tag tone="fg">{label}</Tag>
        </span>
      ) : null}
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-fg text-balance sm:text-4xl">
        {title}
      </h2>
      {lede ? <p className="max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">{lede}</p> : null}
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
