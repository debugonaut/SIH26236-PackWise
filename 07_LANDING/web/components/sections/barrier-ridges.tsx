"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { ArrowDown } from "@/components/ui/icon";
import { arithmetic } from "@/lib/content";

/* ---------------------------------------------------------------------------
   The parallax-landscape homage, carrying data instead of scenery.

   Three ridges, each a film with a measured WVTR at 38 °C and 90 % relative
   humidity. Crest height is proportional to the measured rate on a linear scale
   from the requirement to the worst film, so PVC genuinely stands about seven
   times as tall as BOPP, which is what the numbers say.

   Depth works the way a landscape works: the tallest ridge is furthest away, so
   it stays visible above the nearer, lower ones. Layers travel at different rates
   as you scroll, and the near ridge travels furthest.

   Every ridge rises above the dashed requirement line. That is the actual finding
   of the worked example, and seeing it as a landscape says it faster than a table.

   The viewBox aspect is deliberately close to the frame's, because the ridges are
   stretched to fill and a mismatched aspect would exaggerate the crests.
--------------------------------------------------------------------------- */

const VIEW_W = 1440;
const VIEW_H = 900;
const FLOOR = VIEW_H;
/** Where the requirement sits. Kept clear of the panel that rises over the base. */
const REQUIRED_Y = 800;
const TALLEST_Y = 140;

const LO = arithmetic.verdict.required;
const HI = 34.8;

function crestFor(wvtr: number) {
  const fraction = (wvtr - LO) / (HI - LO);
  return REQUIRED_Y - fraction * (REQUIRED_Y - TALLEST_Y);
}

/** A smooth ridge: a shoulder down to the left, a rounded crest, a longer fall right. */
function ridgePath(crestY: number) {
  const height = FLOOR - crestY;
  const leftEdge = FLOOR - height * 0.55;
  const rightEdge = FLOOR - height * 0.42;
  const leftShoulder = FLOOR - height * 0.74;
  const rightShoulder = FLOOR - height * 0.6;
  return [
    `M0,${FLOOR}`,
    `L0,${leftEdge}`,
    `C 250,${leftShoulder} 470,${crestY} 716,${crestY}`,
    `C 980,${crestY} 1190,${rightShoulder} ${VIEW_W},${rightEdge}`,
    `L${VIEW_W},${FLOOR} Z`,
  ].join(" ");
}

type Ridge = {
  film: string;
  wvtr: number;
  margin: string;
  /** Distance from the viewer. 0 is furthest away. */
  depth: number;
  fill: string;
  stroke: string;
  travel: number;
};

// Ordered back to front: the worst film is the tallest and furthest ridge.
const RIDGES: Ridge[] = [
  {
    film: "PVC",
    wvtr: 34.8,
    margin: "68× over",
    depth: 0,
    fill: "color-mix(in oklab, var(--accent) 15%, var(--surface-2))",
    stroke: "color-mix(in oklab, var(--accent) 45%, var(--line-strong))",
    travel: 14,
  },
  {
    film: "LDPE",
    wvtr: 11.67,
    margin: "23× over",
    depth: 1,
    fill: "color-mix(in oklab, var(--surface-3) 92%, var(--bg))",
    stroke: "var(--line-strong)",
    travel: 34,
  },
  {
    film: "BOPP",
    wvtr: 4.91,
    margin: "9.6× over",
    depth: 2,
    fill: "color-mix(in oklab, var(--surface-2) 78%, var(--bg))",
    stroke: "var(--line)",
    travel: 58,
  },
];

function RidgeLayer({
  ridge,
  index,
  progress,
  reduced,
}: {
  ridge: Ridge;
  index: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduced: boolean;
}) {
  const crest = crestFor(ridge.wvtr);
  const y = useTransform(progress, [0, 1], [0, -ridge.travel]);
  const scale = useTransform(progress, [0, 1], [1.01, 1.045 + index * 0.012]);
  const d = ridgePath(crest);

  return (
    <motion.div
      style={reduced ? undefined : { y, scale, transformOrigin: "50% 100%" }}
      className="absolute inset-0"
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <path d={d} fill={ridge.fill} />
        <path
          d={d}
          fill="none"
          stroke={ridge.stroke}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* The label rides with its own ridge, just above its crest. */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1], delay: 0.2 + index * 0.12 }}
        // Every label sits directly on its own crest, at the same horizontal
        // position, so the three chips read as a height ladder rather than three
        // annotations floating over each other's ridges.
        className="absolute left-1/2 -translate-x-1/2 -translate-y-[135%]"
        style={{ top: `${(crest / VIEW_H) * 100}%` }}
      >
        <div className="flex items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-1.5 hard-shadow-sm">
          <span className="num text-[12px] font-semibold text-fg">{ridge.film}</span>
          <span className="num text-[11px] text-fg-subtle">{ridge.wvtr.toFixed(2)}</span>
          <span className="num rounded-sm bg-error-soft px-1.5 py-0.5 text-[10px] text-error">
            {ridge.margin}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function BarrierRidges() {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30, mass: 0.45 });

  // A short rise only. A large one pushes the panel's own text below the frame's
  // clipping edge mid-transition, which reads as broken rather than as a reveal.
  const panelY = useTransform(smooth, [0.35, 0.8], [16, 0]);
  const panelOpacity = useTransform(smooth, [0.3, 0.7], [0, 1]);
  const lineX = useTransform(smooth, [0.12, 0.7], [-70, 0]);

  return (
    <section
      id="ridge"
      className="relative border-y border-line bg-field-2/40 py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <Tag tone="fg">Three measured films</Tag>
            <h2 className="mt-4 max-w-xl text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              One line they all miss
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-fg-muted">
            Each ridge is a film measured at 38 °C and 90 % relative humidity. Height is the measured
            rate from the requirement to the worst film, so taller means more permeable. The dashed
            line is what the biscuit pack actually needs.
          </p>
        </div>

        <div
          ref={frameRef}
          className="relative h-[64svh] min-h-[470px] sm:min-h-[420px] overflow-hidden rounded-frame border border-line bg-bg"
        >
          {/* Sky */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 76% -4%, color-mix(in oklab, var(--accent) 9%, transparent) 0%, transparent 74%), linear-gradient(to bottom, var(--bg) 0%, var(--surface-2) 100%)",
            }}
          />

          {/* Overlay chrome, as in the reference. */}
          <div className="absolute inset-x-0 top-0 z-40 flex items-start justify-between gap-4 p-5 sm:p-7">
            <div className="flex flex-col gap-2">
              <span className="tag text-fg-muted">Barrier spectrum</span>
              <span className="tag text-fg-subtle">Food packaging · measured values</span>
            </div>
            <motion.div
              style={reduced ? undefined : { x: lineX }}
              className="flex items-center gap-2 rounded-md border border-line bg-surface/95 px-2.5 py-1.5"
            >
              <span className="num text-[11px] text-fg-muted">Requirement</span>
              <span className="num text-[12px] font-semibold text-accent">
                ≤ {arithmetic.verdict.required}
              </span>
            </motion.div>
          </div>

          {/* The landscape. */}
          <div className="absolute inset-0">
            {RIDGES.map((ridge, index) => (
              <RidgeLayer
                key={ridge.film}
                ridge={ridge}
                index={index}
                progress={smooth}
                reduced={!!reduced}
              />
            ))}
          </div>

          {/* The requirement line, drawn over every ridge. */}
          <div
            aria-hidden
            className="absolute inset-x-0 z-30"
            style={{ top: `${(REQUIRED_Y / VIEW_H) * 100}%` }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.3, ease: [0.32, 0.72, 0, 1] }}
              className="h-px origin-left border-t border-dashed border-accent"
            />
            <span className="num absolute -top-5 left-5 rounded-sm bg-bg/90 px-1.5 py-0.5 text-[10px] tracking-wide text-accent">
              every film here is above this line
            </span>
          </div>

          {/* The panel that rises over the scene, as in the reference. */}
          <motion.div
            style={reduced ? undefined : { y: panelY, opacity: panelOpacity }}
            className="absolute inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-5 py-5 backdrop-blur-md sm:px-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="max-w-xl">
                <p className="text-base leading-snug font-semibold tracking-tight text-fg sm:text-lg">
                  Everything on this shelf is above the line.
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">
                  A plain PET film is six to ten times too permeable for that biscuit pack. No lookup
                  table produces this fact. Only the arithmetic does.
                </p>
              </div>
              <Button href="#calculator" variant="secondary" hover="draw" showArrow>
                See the calculation
              </Button>
            </div>
          </motion.div>

          {/* Scroll cue. */}
          <div className="absolute bottom-32 right-7 z-20 hidden lg:block">
            <motion.span
              animate={reduced ? undefined : { y: [0, 6, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-2 rounded-md border border-line bg-surface/90 px-2.5 py-1.5 text-fg-subtle backdrop-blur-sm"
            >
              <ArrowDown size={13} />
              <span className="tag">Scroll to compare</span>
            </motion.span>
          </div>
        </div>
      </Container>
    </section>
  );
}
