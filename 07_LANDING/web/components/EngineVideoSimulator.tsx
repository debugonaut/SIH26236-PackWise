"use client";

import * as React from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Tag } from "@/components/ui/tag";
import { ENTER } from "@/components/ui/reveal";
import { simulator } from "@/lib/content";
import {
  Calendar,
  CircleCheck,
  Gauge,
  Layers,
  ListChecks,
  Package,
  Pause,
  Play,
  Scale,
  Thermometer,
  XCircle,
} from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   The engine, played as video, in ONE box.

   There is no media file here. One clock — a motion value holding seconds — is
   the whole simulation, and every moving thing on screen is a pure function of
   it: the timeline fill, the timecode, the number rolling up, the bars, the
   layers, the crossfade between steps. Nothing is animated independently, so
   nothing can drift out of sync, and scrubbing backwards is free.

   The stage times are the chapter times (`simulator.chapters`). The four step
   visuals are absolutely stacked inside a single shared panel; each one's
   opacity is read straight off the clock, so "step 1 shows up, then 2, then 3,
   then 4" is true by construction rather than by convention.
--------------------------------------------------------------------------- */

const CHAPTERS = simulator.chapters;
const TOTAL = simulator.duration;
const CEILING = 0.16;
const REACH = 0.8;
const WORST = 34.8;

/** Crossfade length, and the lead-in before a step's own visuals begin. */
const FADE = 0.5;
const LEAD = 0.45;

function clamp01(value: number) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function stageAt(seconds: number) {
  let index = 0;
  for (let i = 0; i < CHAPTERS.length; i += 1) {
    if (seconds >= CHAPTERS[i].start) index = i;
  }
  return index;
}

/** A stage runs from its own chapter time to the next one's. */
function spanOf(index: number): [number, number] {
  const start = CHAPTERS[index].start;
  const end = index + 1 < CHAPTERS.length ? CHAPTERS[index + 1].start : TOTAL;
  return [start, end];
}

function clock(seconds: number) {
  const whole = Math.max(0, Math.min(TOTAL, Math.floor(seconds)));
  return `00:${String(whole).padStart(2, "0")}`;
}

/**
 * Visibility of step `index` on the shared panel.
 *
 * A step rises over the FADE seconds after its own chapter time, painting over
 * the pane beneath it (later panes stack on top in DOM order). It holds at 1
 * while the next pane rises, and only drops to 0 once it is fully covered —
 * so at most two panes are ever lit, no transition ever dips towards empty,
 * and pinning a step shows that step and nothing else. The last pane has no
 * successor, so it fades out under the first pane's rise at the loop seam.
 */
function stepOpacity(index: number, seconds: number) {
  const start = CHAPTERS[index].start;
  const next = CHAPTERS[index + 1]?.start;

  let opacity = 0;
  if (seconds >= start) {
    opacity = seconds < start + FADE ? clamp01((seconds - start) / FADE) : 1;
  }
  // Covered by the next pane: hidden from the moment that cover completes.
  if (next !== undefined && seconds >= next + FADE) opacity = 0;
  // Loop seam: fade the final pane out under the first pane's rise.
  if (next === undefined && seconds < FADE) opacity = 1 - clamp01(seconds / FADE);

  return opacity;
}

/**
 * Where a film lands on the track. Log from the requirement upwards, because on
 * a linear scale 34.80 would flatten the other three bars into nothing. A film
 * that fits is measured inside the strip left of the ceiling, linearly.
 */
function barFraction(wvtr: number) {
  const required = simulator.requirement;
  if (wvtr <= required) return CEILING * (wvtr / required);
  const over = Math.log10(wvtr / required) / Math.log10(WORST / required);
  return CEILING + REACH * Math.min(1, over);
}

/**
 * Whether the player is on screen, defaulting to yes.
 *
 * `useInView` starts at false and waits to be told otherwise, so an observer
 * that never reports — a webview that does not run intersection observations,
 * for instance — leaves the demonstration frozen on its first frame with no way
 * to tell why. Starting from `true` inverts the failure: the loop runs, and the
 * only thing that can stop it is the browser actually saying the section is
 * off screen.
 */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = React.useState(true);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
}

/**
 * Reads the clock as text through a formatter. Only this span re-renders while
 * the number rolls.
 *
 * Subscribing to `seconds` (the root motion value, created once in the player)
 * rather than to a transform derived inside a child's render matters: a derived
 * value emits while its owner is rendering, and React flags the subscriber
 * update it triggers mid-render. The root clock only ever emits from the
 * animation frame, never during a render pass.
 */
function Reading({
  value,
  format,
  className,
}: {
  value: MotionValue<number>;
  format: (v: number) => string;
  className?: string;
}) {
  const text = React.useSyncExternalStore(
    React.useCallback((onChange) => value.on("change", onChange), [value]),
    () => format(value.get()),
    () => format(value.get()),
  );
  return <span className={className}>{text}</span>;
}

/* -------------------------------------------------------------------------- */
/* Step 01 — product and storage                                              */
/* -------------------------------------------------------------------------- */

function ProductVisual({ seconds }: { seconds: MotionValue<number> }) {
  const [start, end] = spanOf(0);
  // The moisture the pack may take in fills during the first stage.
  const allowance = useTransform(
    seconds,
    [start + LEAD, start + (end - start) * 0.75],
    [0, 1],
    { clamp: true },
  );
  const { product } = simulator;

  return (
    <div className="flex h-full items-center justify-center gap-6 px-2">
      {/* The real product, so the arithmetic has a face. */}
      <span className="relative hidden h-36 w-44 shrink-0 overflow-hidden rounded-xl border border-line bg-plate shadow-sm sm:block">
        <img
          src="/hero-strawberry.avif"
          width={776}
          height={947}
          alt="A clear punnet of fresh strawberries"
          className="h-full w-full object-cover"
        />
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/55 to-transparent px-2.5 pb-1.5 pt-5">
          <span className="block text-[11px] font-semibold text-white">{product.name}</span>
        </span>
      </span>

      <div className="flex min-w-0 flex-col items-start justify-center gap-2">
        <span className="text-[13px] font-semibold tracking-tight text-fg sm:hidden">{product.name}</span>
        <span className="flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1">
          <Scale size={12} className="text-accent" />
          <span className="num text-[11px] text-fg">{product.mass}</span>
        </span>
        <span className="flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1">
          <Calendar size={12} className="text-accent" />
          <span className="num text-[11px] text-fg">{product.target}</span>
        </span>
        <span className="flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1">
          <Thermometer size={12} className="text-accent" />
          <span className="num text-[11px] text-fg">{product.storage}</span>
        </span>
      </div>

      {/* Moisture budget: 2 % now, 4 % at failure; the pack may take in the gap. */}
      <div className="hidden w-full max-w-[11rem] shrink-0 flex-col md:flex">
        <div className="num flex items-baseline justify-between text-[9.5px] text-fg-subtle">
          <span>moisture budget</span>
          <span className="text-[10.5px] text-fg-muted">{simulator.gain}</span>
        </div>
        <span className="relative mt-1.5 block h-2 rounded-[3px] border border-line bg-surface-2">
          <span className="absolute inset-y-0 left-0 w-1/3 border-r border-line bg-surface-3" />
          <motion.span
            aria-hidden
            className="absolute inset-y-0 left-1/3 w-1/3 origin-left bg-accent/35"
            style={{ scaleX: allowance }}
          />
          <span aria-hidden className="absolute inset-y-0 left-2/3 border-l border-dashed border-line-strong" />
        </span>
        <div className="num relative mt-1 h-3 text-[9px] text-fg-subtle">
          <span className="absolute left-1/3 -translate-x-1/2">{product.startMoisture}</span>
          <span className="absolute left-2/3 -translate-x-1/2">{product.criticalMoisture}</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Step 02 — the required spec, computed                                      */
/* -------------------------------------------------------------------------- */

function ComputeVisual({ seconds }: { seconds: MotionValue<number> }) {
  // The requirement rolls up over most of the stage and stays put at the end;
  // the formatter keeps the roll-up math next to the number it drives.
  const [start, end] = spanOf(1);
  const format = React.useCallback(
    (v: number) =>
      (simulator.requirement * clamp01((v - start - LEAD) / (end - start - LEAD - 0.4))).toFixed(2),
    [start, end],
  );

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5">
      <span className="num text-[12px] text-fg-subtle">{simulator.formula}</span>

      <div className="flex items-baseline gap-2">
        <Reading value={seconds} format={format} className="num text-5xl font-bold leading-none tracking-tight text-accent" />
        <span className="num text-[11px] text-fg-subtle">g/m²/day</span>
      </div>

      <dl className="flex flex-wrap items-center justify-center gap-1.5">
        {simulator.inputs.map((input) => (
          <div
            key={input.label}
            className="num flex items-baseline gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1"
          >
            <dt className="text-[9.5px] text-fg-subtle">{input.label}</dt>
            <dd className="text-[10.5px] text-fg-muted">{input.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Step 03 — which materials qualify                                          */
/* -------------------------------------------------------------------------- */

function FilmBar({ index, seconds }: { index: number; seconds: MotionValue<number> }) {
  const film = simulator.screening[index];
  const [start] = spanOf(2);
  const enter = start + LEAD + index * 0.5;
  const target = barFraction(film.wvtr);
  const shown = useTransform(seconds, (value) => clamp01((value - enter) / 0.9));
  const width = useTransform(shown, (value) => `${(target * value * 100).toFixed(2)}%`);
  // The verdict arrives with the bar that earned it, not before it.
  const verdict = useTransform(shown, [0, 1], [0, 1]);

  return (
    <div className="grid w-full max-w-sm grid-cols-[3.4rem_1fr_5rem] items-center gap-3">
      <span className="flex flex-col leading-none">
        <span className="num text-[11px] text-fg">{film.film}</span>
        <span className="num mt-1 text-[9.5px] text-fg-subtle">{film.wvtr.toFixed(2)}</span>
      </span>

      <span className="relative h-3.5 overflow-hidden rounded-[3px] border border-line bg-surface-2">
        <motion.span
          aria-hidden
          className={cn("absolute inset-y-0 left-0 rounded-[2px]", film.fits ? "bg-ok" : "bg-accent")}
          style={{ width }}
        />
        {/* The requirement itself. Everything that crosses this line fails. */}
        <span
          aria-hidden
          className="absolute inset-y-0 border-l border-dashed border-line-strong"
          style={{ left: `${CEILING * 100}%` }}
        />
      </span>

      <motion.span
        style={{ opacity: verdict }}
        className={cn(
          "num flex items-center justify-end gap-1 text-[10px] tracking-wide",
          film.fits ? "text-ok" : "text-accent",
        )}
      >
        {film.margin}
        {film.fits ? <CircleCheck size={11} /> : <XCircle size={11} />}
      </motion.span>
    </div>
  );
}

function ScreeningVisual({ seconds }: { seconds: MotionValue<number> }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <span className="num text-[11px] text-fg-subtle">
        ceiling {simulator.requirement.toFixed(2)} g/m²/day
      </span>
      <div className="grid w-full max-w-sm gap-2.5">
        {simulator.screening.map((film, index) => (
          <FilmBar key={film.film} index={index} seconds={seconds} />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Step 04 — ranking and structure                                            */
/* -------------------------------------------------------------------------- */

function LaminateLayer({ index, seconds }: { index: number; seconds: MotionValue<number> }) {
  const layer = simulator.laminate[index];
  const [start] = spanOf(3);
  const enter = start + 0.35 + index * 0.35;
  const progress = useTransform(seconds, (value) => clamp01((value - enter) / 0.6));
  const y = useTransform(progress, [0, 1], [14, 0]);
  const scaleX = useTransform(progress, [0, 1], [0.94, 1]);
  const opacity = useTransform(progress, [0, 1], [0.25, 1]);
  const barrier = layer.film === "MET-PET";

  return (
    <motion.div
      style={{ y, scaleX, opacity }}
      className={cn(
        "flex w-full max-w-[17rem] items-center gap-2.5 rounded-[5px] border px-3 py-2.5",
        barrier ? "border-accent/30 bg-accent-soft" : "border-line bg-surface-2",
      )}
    >
      <span
        className={cn(
          "num grid size-4 shrink-0 place-items-center rounded-[3px] text-[9px]",
          barrier ? "bg-accent text-accent-fg" : "bg-surface-3 text-fg-muted",
        )}
      >
        {layer.n}
      </span>
      <span className="num text-[11px] text-fg">{layer.film}</span>
      <span className="truncate text-[10px] text-fg-subtle">{layer.job}</span>
    </motion.div>
  );
}

function StructureVisual({ seconds }: { seconds: MotionValue<number> }) {
  // The last seconds of the loop are the answer, said in one line over the
  // stack. Timed to finish inside the stage so the loop shows it fully.
  const [start] = spanOf(3);
  const verdictIn = useTransform(
    seconds,
    [start + 1.5, start + 1.9],
    [0, 1],
    { clamp: true },
  );
  const verdictScale = useTransform(verdictIn, [0, 1], [0.94, 1]);

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-4">
      <div className="flex gap-1.5">
        {simulator.ranking.map((method) => (
          <span
            key={method}
            className="num rounded-[4px] border border-accent/35 bg-accent-soft px-2 py-0.5 text-[10px] tracking-wide text-accent"
          >
            {method}
          </span>
        ))}
      </div>
      <div className="grid gap-2">
        {simulator.laminate.map((layer, index) => (
          <LaminateLayer key={layer.film} index={index} seconds={seconds} />
        ))}
      </div>

      {/* The verdict: which packaging is best, over everything else on stage. */}
      <motion.div
        style={{ opacity: verdictIn, scale: verdictScale }}
        className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 rounded-xl border border-accent/45 bg-surface/95 px-4 py-3 text-center shadow-lg backdrop-blur-sm"
      >
        <span className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-accent">
          <CircleCheck size={15} />
          {simulator.verdict}
        </span>
        <span className="text-[10.5px] leading-snug text-fg-muted">{simulator.verdictNote}</span>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* The player                                                                  */
/* -------------------------------------------------------------------------- */

const STEP_VISUALS = [ProductVisual, ComputeVisual, ScreeningVisual, StructureVisual];
const STEP_ICONS = [Package, Gauge, ListChecks, Layers];

export function EngineVideoSimulator() {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(frameRef);
  const reduced = useReducedMotion();

  const seconds = useMotionValue(0);
  const [playing, setPlaying] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [scrubbing, setScrubbing] = React.useState(false);
  const [pinned, setPinned] = React.useState<number | null>(null);
  const [stage, setStage] = React.useState(0);
  const [tick, setTick] = React.useState(0);

  useMotionValueEvent(seconds, "change", (value) => {
    setStage(stageAt(value));
    setTick(Math.floor(value));
  });

  // Everything that can hold the clock: leaving the section, hovering, dragging,
  // a locked chapter, or a reader who asked for no motion.
  const running = playing && !held && !scrubbing && pinned === null && !reduced && onScreen;

  useAnimationFrame((_, delta) => {
    if (!running) return;
    const next = seconds.get() + delta / 1000;
    seconds.set(next >= TOTAL ? next - TOTAL : next);
  });

  const fill = useTransform(seconds, [0, TOTAL], ["0%", "100%"]);

  function seek(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    seconds.set(clamp01((clientX - rect.left) / rect.width) * TOTAL);
    setPinned(null);
  }

  /** Clicking a chapter button pins that step with it fully played out. */
  function hold(index: number) {
    if (pinned === index) {
      setPinned(null);
      setPlaying(true);
      return;
    }
    const [, end] = spanOf(index);
    setPinned(index);
    setPlaying(true);
    seconds.set(end - 0.05);
  }

  // Reduced motion: hold step one, fully shown, rather than looping a crossfade
  // the reader asked not to see.
  React.useEffect(() => {
    if (!reduced) return;
    seconds.set(spanOf(0)[1] - 0.05);
    setPinned(0);
  }, [reduced, seconds]);

  const ticker = simulator.ticker[stage];
  const playingLabel = running ? "Pause" : "Play";

  // Crossfade opacities, read straight off the clock so the sequence cannot
  // desync from the timecode, the ticker or the rail.
  const opacity0 = useTransform(seconds, (v) => stepOpacity(0, v));
  const opacity1 = useTransform(seconds, (v) => stepOpacity(1, v));
  const opacity2 = useTransform(seconds, (v) => stepOpacity(2, v));
  const opacity3 = useTransform(seconds, (v) => stepOpacity(3, v));
  const opacities = [opacity0, opacity1, opacity2, opacity3];

  // Stage progress within the active step, for the rail's connector line.
  const progress = useTransform(seconds, (v) => {
    const [start, end] = spanOf(stageAt(v));
    return clamp01((v - start) / (end - start));
  });

  return (
    <div
      ref={frameRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHeld(true);
      }}
      onPointerLeave={() => setHeld(false)}
      className="relative overflow-hidden rounded-frame border-2 border-error bg-surface hard-shadow"
      style={{ boxShadow: "0 0 0 6px var(--error-soft), 0 18px 50px -24px var(--error)" }}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Top bar: what is playing, and at what quality.                      */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-surface-2/70 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="relative grid size-2 shrink-0 place-items-center">
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-accent"
              animate={reduced ? undefined : { scale: [1, 2.4], opacity: [0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
            <span className="size-2 rounded-full bg-accent" />
          </span>
          <Tag tone="accent">{simulator.live}</Tag>
          <span className="hidden text-[11px] font-medium tracking-tight text-fg sm:inline">
            {simulator.title}
          </span>
          <span className="rounded-full bg-error px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white">
            Strawberry example
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="num hidden text-[10px] tracking-[0.12em] text-fg-subtle md:inline">
            [ {simulator.resolution} ]
          </span>
          <span className="num hidden text-[10px] tracking-[0.12em] text-fg-subtle md:inline">
            [ {simulator.speed} ]
          </span>
          <span className="num rounded-md border border-line bg-surface px-2 py-1 text-[11px] tabular-nums text-fg">
            {clock(tick)}
          </span>
          <span className="num text-[10px] text-fg-subtle">/ {clock(TOTAL)}</span>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* The stage: one shared panel, the four steps shown one by one.       */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative bg-bg px-4 py-6 sm:px-6 sm:py-7">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
              maskImage: "radial-gradient(ellipse 86% 76% at 50% 42%, #000 8%, transparent 78%)",
              WebkitMaskImage: "radial-gradient(ellipse 86% 76% at 50% 42%, #000 8%, transparent 78%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 62% 58% at 78% -8%, color-mix(in oklab, var(--accent) 8%, transparent) 0%, transparent 72%)",
            }}
          />
        </div>

        <div className="relative">
          {/* The one rectangle. Four visuals absolutely stacked; the active
              step is lit, the rest are invisible (and inert to pointers). */}
          <div className="relative h-[18.5rem] sm:h-[18rem] lg:h-[16.5rem]">
            {STEP_VISUALS.map((Visual, index) => (
              <motion.div
                key={index}
                aria-hidden={stage !== index}
                className={cn("absolute inset-0", stage !== index && "pointer-events-none")}
                style={{ opacity: opacities[index] }}
              >
                <Visual seconds={seconds} />
              </motion.div>
            ))}
          </div>

          {/* Step rail: 01 → 04 with a filling connector, each dot click-to-hold. */}
          <div className="relative mt-5">
            <span
              aria-hidden
              className="absolute top-[13px] right-[12.5%] left-[12.5%] h-px bg-line"
            />
            <motion.span
              aria-hidden
              className="absolute top-[13px] right-[12.5%] left-[12.5%] h-px origin-left bg-accent"
              style={{ scaleX: progress }}
            />
            <div className="relative grid grid-cols-4">
              {CHAPTERS.map((chapter, index) => {
                const Icon = STEP_ICONS[index];
                const live = stage === index;
                const done = stage > index;
                return (
                  <button
                    key={chapter.n}
                    type="button"
                    onClick={() => hold(index)}
                    aria-pressed={pinned === index}
                    aria-current={live ? "step" : undefined}
                    aria-label={`Step ${chapter.n}: ${chapter.label}`}
                    className="group flex flex-col items-center gap-1.5 px-1"
                  >
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-full border bg-surface transition-colors duration-300",
                        live
                          ? "border-accent/50 text-accent shadow-[0_0_0_3px_var(--accent-soft)]"
                          : done
                            ? "border-line-strong text-ok"
                            : "border-line text-fg-subtle",
                      )}
                    >
                      {done ? <CircleCheck size={13} /> : <Icon size={13} />}
                    </span>
                    <span
                      className={cn(
                        "truncate text-[10.5px] font-medium transition-colors sm:text-[11px]",
                        live ? "text-fg" : "text-fg-subtle group-hover:text-fg",
                      )}
                    >
                      {chapter.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Ticker: one jargon word, in plain English, swapping with the stage. */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-t border-line bg-surface/80 px-4 py-3 backdrop-blur-md sm:px-5">
        <motion.p
          key={stage}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: ENTER }}
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
        >
          <Tag tone="accent">{ticker.term}</Tag>
          <span className="text-[11.5px] leading-snug text-fg-muted">{ticker.plain}</span>
        </motion.p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Bottom bar: transport, scrub, chapters.                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-t border-line bg-surface-2/70 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setPinned(null);
              setPlaying(pinned === null ? !playing : true);
            }}
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-line-strong hover:text-accent"
          >
            <span className="sr-only">{playingLabel}</span>
            {running ? <Pause size={12} /> : <Play size={12} />}
          </button>

          <div className="min-w-0 flex-1">
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label="Simulation timeline"
              aria-valuemin={0}
              aria-valuemax={TOTAL}
              aria-valuenow={tick}
              aria-valuetext={clock(tick)}
              onPointerDown={(event) => {
                setScrubbing(true);
                seek(event.clientX);
                try {
                  event.currentTarget.setPointerCapture(event.pointerId);
                } catch {
                  // Capture only buys us drags that leave the strip. The scrub
                  // itself has already happened, so a refusal is not fatal.
                }
              }}
              onPointerMove={(event) => {
                if (scrubbing) seek(event.clientX);
              }}
              onPointerUp={() => setScrubbing(false)}
              onPointerCancel={() => setScrubbing(false)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  event.preventDefault();
                  setPinned(null);
                  seconds.set(
                    Math.max(0, Math.min(TOTAL, tick + (event.key === "ArrowRight" ? 1 : -1))),
                  );
                }
              }}
              className="cursor-pointer py-2"
            >
              <span className="relative block h-1 rounded-full bg-surface-3">
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded-full bg-accent"
                  style={{ width: fill }}
                />
                <motion.span
                  aria-hidden
                  className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-strong bg-surface shadow-xs"
                  style={{ left: fill }}
                />
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
              {CHAPTERS.map((chapter, index) => (
                <button
                  key={chapter.n}
                  type="button"
                  onClick={() => hold(index)}
                  aria-pressed={pinned === index}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-left transition-colors",
                    pinned === index ? "bg-accent-soft text-accent" : "text-fg-subtle hover:text-fg",
                  )}
                >
                  <span className="num text-[9.5px]">{chapter.n}</span>
                  <span className="truncate text-[10.5px] font-medium">{chapter.label}</span>
                  <span className="num ml-auto text-[9.5px] opacity-70">{clock(chapter.start)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
