# Stitch prompts — PackWise dashboard redesign (v4, per-screen files)

The redesign prompt has been split into **five self-contained files**, one per screen.
Paste one file into Stitch at a time — each carries everything it needs (furniture,
type system, colour contract, real values, animation spec, negative tail), so no shared
"design system" block is required and any file works in a fresh Stitch chat.

**The structural revamp (v5)** — this is not a reskin. The old horizontal top stepper is
gone. Every screen is now three regions:

- **Specimen column** (300px, permanent) — the pack's photograph on the cream plate plus
  a provenance-ticked composition readout. The specimen never leaves the screen; on
  first run it is deliberately empty-but-present (a dashed outline on the plate).
- **Step spine** (foot of the specimen column) — four 44px rows, one per step, each with
  its own bottom fill; replaces the top stepper as the only progress signal.
- **Working column** — the step's own layout (search hero / two clusters / sparse row /
  no-numbers) — and, on the four step screens, the **verdict zone at rest**: the empty
  instrument (ceilings "—", empty 10×10 waffle, empty days-track) fully drawn but without
  readings. The verdict screen populates that exact zone — nothing appears from nowhere.

A rendered reference lives at `stitch/preview.html` — open it, screenshot each frame, and
attach the screenshot to the matching prompt for maximum fidelity.

## The five files

| # | File | Screen | Its layout idea | Its one animation idea |
|---|------|--------|-----------------|------------------------|
| 1 | `stitch/01-commodity.md` | Step 1 · Commodity | Search-as-hero: focused field with the results dropdown open (IFCT rows above the hairline, "From the market · 8,565 real packs" below), composition row filled beneath | Blur-fade entrance cascade; dropdown rows staggered ≤ 50ms |
| 2 | `stitch/02-storage.md` | Step 2 · Storage | Two clusters, not a grid — `( duration )` shelf-life/transport, `( environment )` temp + segmented + RH, segmented control deliberately 8px from temperature | Magic-move segmented control: the red active slot glides between slots (~300ms ease-fluid) |
| 3 | `stitch/03-package.md` | Step 3 · Package | Deliberately sparse; one row of three fields; permeable area emphasised with accent border + `( denominator )` tag. No pack schematic — the numbers are the content | Border draw-in on the emphasised field — the screen's single focal moment |
| 4 | `stitch/04-preferences.md` | Step 4 · Preferences | No numerics, so no field grid: full-width prioritise segmented control with per-slot descriptors, micro-perforation switch | Gliding indicator (shared with #2) + ease-fluid switch slide |
| 5 | `stitch/05-verdict.md` | Verdict — result, refusal, computing, unreachable | Required-barrier card with hairline-grid stat cells; ten shelf-life bars with the red requirement line at 90 day inside every track; registration-square top-pick card; hairline-ruled elimination table | One master timeline: count-up ceilings → bars grow → requirement line fades in → registration square's single overshoot spring |

Prompt 5 also specifies the three not-result states: **amber refusal** (a first-class
answer, never an error page), **computing** (single spinner + one line), and **engine
unreachable** (geometry held exactly, warm shimmer at value size, layout must not move).

## Order of use

1. `stitch/01-commodity.md` → 2. `stitch/02-storage.md` → 3. `stitch/03-package.md` →
4. `stitch/04-preferences.md` → 5. `stitch/05-verdict.md`

The order matters mainly for you, not Stitch: each file repeats the furniture, so Stitch
can take them in any order — but generating in sequence keeps its memory of the rail,
stepper, and card language consistent across the set.

## Animation doctrine (applies to every screen)

The motion specs in the five files are grounded in the `.agents/skills/` library:

- **`.agents/skills/animate-ui`** — interactions in the 100–250ms band; transform and
  opacity only; overlay Pattern A (150ms ease-out-fluid enter / 100ms exit); never
  animate keyboard-triggered actions; explicit reduced-motion guards.
- **`.agents/skills/micro-interaction`** — enter ease-out `cubic-bezier(0.16,1,0.3,1)`,
  exit faster; springs only where overshoot is wanted; `prefers-reduced-motion` always.
- **12-principles-of-animation** — stagger ≤ 50ms per item; ONE focal element animating
  at a time; subtle deformation only (0.95–1.05).
- **animation-systems** — choreography is reading order (primary first, secondary
  staggers after); animate once on view; "if it doesn't serve hierarchy, feedback,
  attention, or continuity, delete it".
- **gsap / gsap-react** — a timeline (via `useGSAP`, scoped, with cleanup and
  `matchMedia` reduced-motion) is reserved for the verdict screen's master sequence;
  everywhere else stays on `motion/react`/CSS.
- **lieflat-charts** — data marks animate fast-in-fast-out with no bounce; the kit's own
  bar grammar (`components/sections/example.tsx`) remains the canonical form.
- WebGL / three.js skills are deliberately unused: heavy 3D is banned outside hero
  moments by `animation-systems`, and this is a lab bench, not a landing page.

## OSS component mapping (implementation-side, not for Stitch)

| Effect | Library / skill | Notes |
|---|---|---|
| Blur-fade entrance cascades | 21st.dev / MagicUI "Blur Fade", or plain `motion/react` | `motion/react` is already a dependency — default |
| Gliding segmented indicator | 21st.dev / shadcn "Tabs with Gliding Indicator", MagicUI "Animated Highlighted Tabs", or shared `layoutId` | Build once, reuse on screens 2 and 4 |
| Count-up figures | kit `Counter` (`components/ui/counter.tsx`); alternatives: 21st.dev "Number Ticker", ReactBits "CountUp" | Kit component already reduced-motion aware |
| Shelf-life bars | kit grammar from `components/sections/example.tsx`; animate `scaleX` with `transform-origin: left` for strict transform-only compliance | Requirement line lives inside the track |
| Verdict master sequence | GSAP timeline via `@gsap/react` `useGSAP` (scoped, cleanup, `matchMedia`); fallback: `motion/react` stagger | The one screen where a timeline earns its keep |
| Shimmer (engine unreachable) | shadcn Skeleton or an Aceternity shimmer, restyled to warm surfaces | Geometry must match the answer state exactly |
| Press-into-shadow buttons | already in `components/ui/button.tsx` | No OSS needed |

## Engineering constraints (unchanged, for us)

- **Graphable data only.** Chart `estimated_shelf_life_days`, `match_score`, counts, and
  the scalar `wvtr_required`/`otr_required`. `otr_range`/`wvtr_range` are **strings**
  ("1–10") — never parse a unit out of a string (`lib/api.ts` rule 2), so no range axes.
- **The four outcome colours are contracts** in `app/globals.css`: red = action/failed,
  green = computed and passing, amber = one more measurement needed (R-02…R-06), rust =
  defective request (R-07…R-09). Restyle, never reassign.
- **No overflow-hidden container around step or result content** — a rounded wrapper once
  clipped the commodity dropdown; overlays must always escape.
- **Kit adoption is the point**: Back/Continue adopt `components/ui/button.tsx`; tags,
  badges, cards, and the stat-cell grid come from the kit, closing the dashboard's drift.
- **Icons**: Lucide only via `components/ui/icon.tsx` (size 16, strokeWidth 1.5).
- Radii and easings reuse the `@theme` tokens (`--radius-card` 22px, `--radius-frame`
  28px, `--ease-fluid`, `--ease-enter`, `--ease-overshoot`).
