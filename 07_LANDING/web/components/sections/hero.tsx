"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { project } from "@/lib/content";
import { CircleCheck, Factory, Layers, Microscope, Tractor } from "@/components/ui/icon";
import { FLUID } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { useLocalePrefix, withLocale } from "@/lib/use-locale-prefix";

/* -------------------------------------------------------------------------- */
/* Depth                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * One scroll progress, several depths.
 *
 * The hero is built as a shallow diorama. The pack drifts furthest, the type
 * around it less, the cards resting on the page least. Every layer is a
 * transform of the same smoothed progress value, so no two of them can disagree
 * about where the page is — which is what makes the photograph read as sitting
 * above the cards rather than sliding against them.
 *
 * Travel is one-way, from the resting position upward: at the top of the page
 * every layer sits exactly where the composition puts it, and scrolling past
 * pulls the pack away from the type around it. A two-way drift would offset the
 * whole composition at rest by half its travel.
 */
function Drift({
  progress,
  distance,
  delay = 0,
  className,
  style,
  children,
}: {
  progress: MotionValue<number>;
  distance: number;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const y = useTransform(progress, [0, 1], [0, -2 * distance]);

  return (
    <motion.div
      className={className}
      style={reduced ? style : { ...style, y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1, ease: FLUID, delay }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                     */
/* -------------------------------------------------------------------------- */

/** The four people this tool is for, in the order the page argues for them. */
const audienceIcons = [Tractor, Factory, Microscope, Layers];
const audienceKeys = ["farmer", "smallProducer", "researcher", "converter"] as const;



/** The right-hand card's thumbnail is a second, tighter look at the same pack. */
const THUMB_POSITION = "49% 38%";

/** Shown rows of the 947-row source: the tray, its shadow, and nothing else. */
const PACK_POSITION = "50% 53%";

/* -------------------------------------------------------------------------- */
/* Hero                                                                        */
/* -------------------------------------------------------------------------- */

export function Hero() {
  const t = useTranslations("Hero");
  // Button renders a plain anchor, so /login has to carry the locale itself.
  const localePrefix = useLocalePrefix();
  const headline = [0,1,2,3,4].map(i => t(`headline.${i}`));
  const audiences = audienceKeys.map((key, i) => ({ Icon: audienceIcons[i], label: t(key) }));
  const stage = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ["start start", "end start"],
  });
  /*
   * Clamped, because at the top of the page the hero's own top is already below
   * the viewport's top: an unclamped progress is negative there, and every layer
   * would sit a few pixels below where the composition puts it.
   */
  const clamped = useTransform(scrollYProgress, [0, 1], [0, 1], { clamp: true });
  const progress = useSpring(clamped, { stiffness: 90, damping: 26, mass: 0.5 });

  return (
    <div id="top" className="relative isolate overflow-hidden">
      <Container className="relative z-10 pt-8 pb-12 lg:pt-10 lg:pb-14">
        {/*
          The stage. On a large screen every layer is placed by percentage inside
          a box whose proportions are fixed, which is what keeps the composition
          the same at any desktop width. On a phone the same layers fall back
          into a single column, in reading order, and the percentages are ignored.
        */}
        <div ref={stage} className="relative lg:aspect-[7/5]">
          {/* Who the page is for, then the claim, in five short lines. */}
          <Drift
            progress={progress}
            distance={10}
            className="w-full lg:absolute lg:top-[4%] lg:left-0 lg:w-[20%] lg:max-w-[215px] lg:z-20"
          >
            <StackedHeadline />
            <p className="mt-3.5 text-[12px] leading-relaxed text-fg/80 sm:text-[12.5px]">
              {t("description")}
            </p>
          </Drift>

          {/* The pack: the only thing on the page that is a photograph. */}
          <Drift
            progress={progress}
            distance={30}
            delay={0.15}
            className="mt-8 lg:absolute lg:top-[1%] lg:left-1/2 lg:mt-0 lg:w-[64%] lg:-translate-x-1/2"
          >
            <div className="relative aspect-[776/606] w-full">
              {/*
                The photograph multiplies against a plate of the page's own
                colour, so its white studio field lands exactly on the page and
                what is left of that white is the photograph's own shadow, which
                is a real shadow and worth keeping. The feather mask is what lets
                the plate end: it fades the outer 5 % a side, which is empty
                backdrop. The tray's own edge sits at 9 % of the frame.
              */}
              <div className="pack-fade absolute inset-0">
                <div aria-hidden className="absolute inset-0 bg-bg dark:bg-plate" />
                <img
                  src="/hero-strawberry.avif"
                  width={776}
                  height={947}
                  alt={t("packAlt")}
                  className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
                  style={{ objectPosition: PACK_POSITION }}
                />
              </div>
            </div>
          </Drift>

          {/* The number, on the card the reference puts a rating on. */}
          <Drift
            progress={progress}
            distance={22}
            delay={0.35}
            className="mt-8 w-full max-w-sm lg:absolute lg:top-[9%] lg:right-0 lg:mt-0 lg:w-[23%] lg:max-w-none"
          >
            <div className="rounded-card border border-line bg-surface p-3 hard-shadow-sm">
              <div className="overflow-hidden rounded-lg bg-plate">
                <img
                  src="/hero-strawberry.avif"
                  width={776}
                  height={947}
                  alt={t("thumbAlt")}
                  aria-hidden
                  className="h-[5.5rem] w-full object-cover mix-blend-multiply lg:h-[6.5rem]"
                  style={{ objectPosition: THUMB_POSITION }}
                />
              </div>
              <div className="mt-3 text-center">
                <span className="tag text-accent font-medium">{t("freshCommodity")}</span>
                <p className="mt-1 text-[12px] leading-snug text-balance text-fg-muted">
                  {t.rich("thumbDescription", {
                    span: (chunks) => <span className="num font-semibold text-accent">{chunks}</span>,
                    unit: (chunks) => <span className="num">{chunks}</span>
                  })}
                </p>
              </div>
            </div>
          </Drift>

          {/* The signature: two giant words, one flush left, one flush right. */}
          <div
            aria-hidden
            className="pointer-events-none mt-10 flex select-none items-end justify-between lg:contents"
          >
            <GiantWord progress={progress} word={t("specifyWord")} distance={16} side="left" />
            <GiantWord progress={progress} word={t("barrierWord")} distance={26} side="right" />
          </div>

          {/* What is behind the answers, and the one thing to do next. */}
          <Drift
            progress={progress}
            distance={8}
            delay={0.5}
            className="mt-8 w-full max-w-sm lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[24%] lg:max-w-none lg:z-20"
          >
            <div className="relative rounded-card border border-line bg-surface p-4 hard-shadow-sm">
              {/* The reference's two registration squares, at opposite corners. */}
              <span aria-hidden className="absolute -top-1.5 -left-1.5 size-2 bg-accent" />
              <span aria-hidden className="absolute -right-1.5 -bottom-1.5 size-2 bg-accent" />

              <ul className="flex items-center">
                {audiences.map(({ Icon, label }, index) => (
                  <li
                    key={label}
                    title={label}
                    className="-ml-2 grid size-8 place-items-center rounded-full border border-line bg-surface-2 text-fg-muted first:ml-0"
                    style={{ zIndex: audiences.length - index }}
                  >
                    <Icon size={14} />
                  </li>
                ))}
              </ul>

              <p className="num mt-3 text-3xl font-semibold tracking-tight text-fg">{t("foodsCount")}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-fg-muted">
                {t("foodsCovered")}
              </p>

              <div className="mt-3 flex items-start gap-2 border-t border-line pt-3">
                <CircleCheck size={13} className="mt-0.5 shrink-0 text-ok" />
                <span className="text-[12px] leading-snug font-medium text-fg">
                  {t("sameArithmetic")}
                </span>
              </div>
            </div>
          </Drift>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full lg:contents">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto lg:absolute lg:bottom-[7%] lg:left-1/2 lg:-translate-x-1/2 lg:z-30">
              <Button
                href={withLocale(localePrefix, "/login")}
                size="lg"
                showArrow
                className="w-full sm:w-auto"
              >
                {t("launchPlatform")}
              </Button>
              <Button href="#calculator" variant="secondary" size="lg" className="w-full sm:w-auto">
                {t("tryLiveDemo")}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Parts                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The oversized one-word-per-side display type.
 *
 * The left word sits in the clear band between the base of the pack and the top
 * of the card, exactly as the reference stacks them. That band is inside the
 * frame the pack was photographed on and the pack drifts away from it, so it is
 * ink on the plate; the right word drops lower and stays on the page proper.
 * Sizes are fixed from `lg` because the stage stops growing at container width.
 *
 * That reading holds in the light theme, where the page is the same colour as
 * the plate. In the dark theme it does not, because the word is flush to the
 * stage's left edge: the frame only begins around 26 % in, so roughly half of
 * "SPECIFY" — including the whole first syllable — crosses onto the page proper,
 * where dark ink on a near-black field is invisible and the word appears cut in
 * half. So the dark theme draws it in the theme's own foreground and lets
 * `mix-blend-difference` do the rest: the same class of colour difference either
 * way, white on the page and ink-inverted over the cream, legible across the
 * whole word instead of only the half that happens to land on the pack.
 *
 * That override is spelled `lg:[.dark_&]` rather than the `dark:` variant on
 * purpose. Both colours are one class deep, so they score the same specificity
 * and the winner would come down to the order Tailwind happens to emit them in;
 * naming the ancestor makes the intent — and the result — unambiguous.
 */
function GiantWord({
  progress,
  word,
  distance,
  side,
}: {
  progress: MotionValue<number>;
  word: string;
  distance: number;
  side: "left" | "right";
}) {
  return (
    <Drift
      progress={progress}
      distance={distance}
      delay={0.45}
      className={cn(
        "display text-[clamp(1.9rem,10vw,3.25rem)] lg:text-[6.5rem]",
        side === "left"
          ? "text-fg lg:absolute lg:bottom-[27%] lg:left-0 lg:text-plate-ink lg:[.dark_&]:text-fg dark:mix-blend-difference"
          : "text-fg lg:absolute lg:right-0 lg:bottom-[18%]",
      )}
    >
      {word}
    </Drift>
  );
}

/**
 * The claim, in five short lines.
 *
 * Plain weight and leading rather than the `display` utility: a leading of 0.82
 * is right for one huge word and far too tight for a stack of five lines at
 * reading size. Each line rises out from behind a mask.
 *
 * This is the page's h1: the giant words either side of the pack are decoration,
 * but this sentence is the claim the whole page argues.
 */
function StackedHeadline() {
  const reduced = useReducedMotion();
  const t = useTranslations("Hero");
  const lines = [0,1,2,3,4].map(i => t(`headline.${i}`));

  return (
    <h1 className="mt-3.5 text-[1.4rem] font-bold uppercase leading-[1.06] tracking-[-0.02em] text-fg sm:text-[1.6rem] lg:text-[1.85rem]">
      {lines.map((line, index) =>
        reduced ? (
          <span key={line} className="block">
            {line}
          </span>
        ) : (
          <span key={line} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.85, ease: FLUID, delay: 0.2 + index * 0.07 }}
            >
              {line}
            </motion.span>
          </span>
        ),
      )}
    </h1>
  );
}
