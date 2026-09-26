# Landing Page Component Inventory (SIH26236)

**Status: proposal only.** Nothing in this file has been built, and nothing in it should be built until a
choice is recorded against it. Every component lists **options**, not a decision. Where an option is
named, the source library is named too.

**Reading order:** §1 and §2 are prerequisites (they constrain every component below). §3 is the uniform
button system, because it is the one thing that must be decided once and applied everywhere. §4 to §13 are
the component groups. §14 is the library map. §15 is the decision sheet.

**Locked so far (2026-09-25):** Next.js App Router · Motion · Lucide at 16 px / 1.5 stroke · repo visual
restraint wins over the reference sites' visual language. See §1. Everything else in §15 is still open,
and §15 row 6 (the primary button hover) is the one that unblocks the most work, because every other
component inherits it.

---

## 1. Prerequisites before any component is written

**Decided on 2026-09-25** (rows marked DECIDED are locked):

| Decision | Why it blocks everything | Resolution |
|---|---|---|
| **Framework** | Determines metadata handling, route transitions and server/client boundaries | **DECIDED — Next.js App Router.** Metadata and OG tags via the Metadata API; heavy motion lives in `"use client"` islands; the static content sections stay server components |
| **Motion engine (primary)** | Every animation below is written against one of these | Motion (`motion/react`) as the default. GSAP + ScrollTrigger permitted **only** for the four-stage chain if it becomes a pinned scroll scene |
| **Styling** | Variant API shape depends on it | Tailwind v4 + `cva` + `tailwind-merge` |
| **Icon set** | Button and nav uniformity depends on one stroke width across the whole page | **DECIDED — Lucide only**, re-exported through a single `components/ui/icon.tsx` wrapper that pins `size={16}` and `strokeWidth={1.5}` so no page can drift |
| **Primitive base** | Whether components are owned or vendored | shadcn/ui (Radix) — the referenced libraries all assume it, so copy-paste from hover.dev / 21st.dev drops in |
| **Theme mode** | Determines the whole token layer | Light + dark, animated transition |
| **Visual tone** | Governs every glow, shadow, gradient and background decision | **DECIDED — repo rules win.** 1px borders and backdrop blur for separation, one accent, no glow, no heavy shadows, no background gradients. Expressive motion is reserved for motion that carries data |

### Consequences of "repo rules win" (do not relitigate these per component)

- **Icon conflict is closed.** `ui-copy-standards.md` §1 wins over `landing-page-design` §B6. Lucide,
  `size={16}`, `strokeWidth={1.5}`, zero emoji, in every component including buttons.
- **§8's aurora, beams, particles, threads, hyperspeed and liquid-chrome backgrounds are out.** Only
  `GridBackground`, `DotGridBackground`, `NoiseOverlay` and the custom `LaminateSweep` survive, and the
  grid or dots must not drift enough to read as decoration.
- **Buttons cannot use shiny sweep, glow, gradient shadow, wet paint or neubrutalism.** The permitted
  hover language narrows to: **draw outline**, **spotlight**, **arrow swap**, **border shift**, and
  **text scramble** (only where the label is a value the user can recompute).
- **The hero heading gradient is the sole permitted gradient** (`landing-page-design` §B5 permits it on
  text only). Nothing else may use one.
- **Colour becomes semantic.** With no accent-as-decoration, the only colours that may carry meaning are
  the refusal/error status colours and the pass/fail verdict colours. Everything else is greyscale plus
  the single accent on active nav state.

> **One inherited tension to be aware of.** `ui-copy-standards.md` is written for a *geospatial map
> application* (canvas primacy, orange `#f97316` accent, 100vw × 100vh map). The repo at that path is
> SIH26236, a packaging recommender. Its icon, colour-restraint and copy rules transfer; its canvas, zone
> and floating-overlay rules do not. Take the discipline, not the layout.

---

## 2. The motion contract (decide once, apply everywhere)

Every component below inherits these. They are the reason the page will feel uniform.

| Token | Proposed value | Source |
|---|---|---|
| UI duration band | 100–250 ms for interaction feedback; 800 ms+ for scroll reveals | `micro-interaction` skill |
| Scroll-reveal curve | `cubic-bezier(0.32, 0.72, 0, 1)` at 700 ms | `landing-page-design` §B7 |
| Enter / exit easing | `cubic-bezier(0.16, 1, 0.3, 1)` in, faster out | `micro-interaction` skill |
| Overshoot | `cubic-bezier(0.34, 1.56, 0.64, 1)` — sparingly | `micro-interaction` skill |
| Spring default | `stiffness: 400, damping: 30`; bounce is `damping: 12` | `micro-interaction` skill |
| Press feedback | `scale(0.96)` or `translateY(1px)`, instant | `landing-page-design` §B9 |
| Animated properties | `transform` and `opacity` only | `60fps-animation` skill |
| Reveal mechanism | `IntersectionObserver` only — **never** `window.addEventListener('scroll')` | `landing-page-design` §B7 |
| Reduced motion | Global guard; drop movement, keep opacity | `accessible-animation` skill |
| Scroll-progress drives | `useScroll` + `useTransform`, or GSAP ScrollTrigger | `animation-on-scroll`, `gsap-scrolltrigger` skills |

Components to build for this layer:

1. **`MotionConfig` / `MotionProvider`** — mounts reduced-motion detection and the shared easing/timing
   tokens so no component invents its own.
2. **`Reveal`** — generic in-view wrapper. Options: (A) fade + translateY + blur, (B) clip-path wipe,
   (C) character/word stagger, (D) scale + rotate. One is chosen and every section uses it.
3. **`Stagger`** — parent that sequences children. Choices: index-based delay, spring chain, or scroll
   progress mapping.
4. **`ParallaxLayer`** — depth by scroll offset. Option: real parallax (transform) vs. faux parallax
   (background-position) vs. none.
5. **`useScrollProgress`**, **`useInView`**, **`useReducedMotion`**, **`useIsomorphicLayoutEffect`** —
   hooks, listed in §13.

---

## 3. The uniform button system

**The requirement:** one primary button component, one hover language, applied everywhere. Not eight
different buttons.

### 3.1 The API

```
<Button variant="primary|secondary|ghost|outline|link" size="sm|md|lg"
        iconLeft iconRight loading disabled asChild / href>
```

- Renders `<button>` by default, `<a>` when `href` is present, or the child when `asChild`.
- One `size` ladder with fixed padding so the height never varies between sections.
- One focus ring shared across all variants (accessibility requirement, not optional).
- Six states every variant must ship: **default, hover, active, focus-visible, loading, disabled.**

### 3.2 Uniform hover — pick ONE and apply to all

| # | Hover treatment | What moves | Source |
|---|---|---|---|
| A | **Shiny sweep** — a diagonal light band crosses the face | gradient `translateX` | hover.dev `Shiny Button` |
| B | **Spotlight follow** — radial highlight tracks the cursor | radial-gradient position from `useMousePosition` | hover.dev `Spotlight Button` |
| C | **Dot expand** — a grid of dots fills from the cursor point | per-dot `scale` + stagger | hover.dev `Dot Expand Button` |
| D | **Rounded slide** — a filled pill slides in behind the label | `border-radius` + `scaleX` | hover.dev `Rounded Slide Button` |
| E | **Draw outline** — the border draws itself around the button | `stroke-dashoffset` on an SVG rect | hover.dev `Draw Outline Button` |
| F | **Magnet** — the label drifts toward the cursor, springs back | spring transform on pointer move | hover.dev `Magnet Button` |
| G | **Arrow swap** — trailing icon exits, new one enters from the opposite side | dual translate + clip | 21st.dev button collection |
| H | **Marquee** — the label scrolls on hover | duplicated label, infinite translate | hover.dev `Marquee Button` |
| I | **Glow / gradient shadow** — a soft coloured bloom grows underneath | box-shadow spread + opacity | hover.dev `Gradient Shadow Button` |
| J | **Text scramble** — label characters resolve from glyph noise | per-character interval | hover.dev `Encrypt Button`, `text-scramble` in reactbits |
| K | **Interactive hover button** — background wipes and label doubles up | clip-path width + layered label | magicui `Interactive Hover Button` |
| L | **Border beam** — a light runs once around the perimeter | conic-gradient angle via CSS `@property` | magicui `Border Beam` |

**Narrowed by the "repo rules win" decision in §1.** Permitted: **E (draw outline)** or **A (shiny
sweep, toned down to a low-contrast sheen)** for primary; **B (spotlight)** reserved for the hero CTA
only; **G (arrow swap)** for secondary. Excluded by the repo's own rules: **I (glow / gradient shadow)**,
**H (marquee)** in a CTA, and every joke treatment (`Wet Paint`, `Neu Follow`, `Splash`,
`Neubrutalism`). **J (text scramble)** is permitted on exactly one button — the copy-value button —
because there the animation communicates that a number is being transferred, not decorated.

### 3.3 Variant-specific behaviour (must be decided, not inherited)

| Variant | Hover | When to use |
|---|---|---|
| `primary` | Full treatment from §3.2 + subtle lift | One per section, maximum |
| `secondary` | Border/background shift only, no sweep | Adjacent to primary |
| `ghost` | Background tint + label slide | Nav, dense lists |
| `outline` | Border fills inward | "See the refusal behaviour" |
| `link` | Underline draws left to right | Inline references |
| `icon` | Background swell, icon rotates or morphs | Theme toggle, copy-to-clipboard |

### 3.4 Button-adjacent primitives

1. **`ButtonGroup`** — enforces spacing so two buttons never sit at inconsistent gaps.
2. **`CopyButton`** — copies a value or JSON snippet. **Critical differentiator:** the content is built
   around values the user is invited to recompute. Hover → click → `Check` morph, then a toast.
   Animate the icon morph, do not swap icons.
3. **`LoadButton`** — label morphs to spinner to success in one continuous motion, element stays mounted.
   Source: hover.dev `Load Button`, motion.dev multi-state submit feedback.
4. **`ThemeToggleButton`** — see §4.
5. **`ScrollToTopButton`** — appears after a scroll threshold; decide: fade-in vs. spring-up.

---

## 4. Theme layer and the light/dark animation

| # | Component | Purpose | Animation options |
|---|---|---|---|
| 1 | `ThemeProvider` | Class-based theme on `<html>`, persisted, `prefers-color-scheme` default | — |
| 2 | `ThemeToggleButton` | Light/dark switch | **A** Sun↔Moon icon morph (rotate + mask, hover.dev style) · **B** sliding pill with `layoutId` · **C** circular view-transition wipe from the click point (`document.startViewTransition` + clip-path) · **D** cross-fade of tokens only |
| 3 | `ThemeTransitionLayer` | Prevents the flash of wrong theme | Inline blocking script + optional colour overlay |
| 4 | `TokenLayer` | Single source for surface, border, text, accent | — |
| 5 | `AccentProvider` | The repo's own rules mandate exactly **one** accent for active states (`ui-copy-standards` §3) | Fixed · data-derived |

**Colour constraint inherited from the docs, not invented.** `landing-page-design` §B4 limits dark
backgrounds to `#000000 · #181818 · #1F1F1F · #272727 · #313131`. `ui-copy-standards` §3 adds: separation
comes from 1px borders and backdrop blur, **not** glow or heavy shadow; and "colours are data, not
decoration" — which maps perfectly onto this project, where the only semantic colours that should appear
are the **status** colours (`R-01_OK` success, `R-02`–`R-06` refusal, `R-07`–`R-09` error) and the
**pass/fail** colours in the material verdict table. Decide whether that is the accent strategy.

---

## 5. Layout and structure primitives

| # | Component | Purpose | Notes |
|---|---|---|---|
| 1 | `Container` | Max-width + gutter, one value page-wide | Prevents per-section drift |
| 2 | `Section` | Vertical rhythm, `id` anchor, semantic `<section>` | Owns the reveal-on-enter behaviour |
| 3 | `SectionHeading` | Eyebrow + heading + optional lede | `text-wrap: balance` |
| 4 | `Stack` / `HStack` / `VStack` | Spacing only from the spacing table | — |
| 5 | `Grid` / `BentoGrid` | 12-col and bento variants | Bento: aceternity `Bento Grid` |
| 6 | `Card` / `Surface` | Panel with border + optional blur | Nested radius formula applies |
| 7 | `Panel` | Floating glass overlay (nav, demo panel) | `bg-slate-900/85 backdrop-blur-md` |
| 8 | `Divider` / `SectionDivider` | Rules | Options: plain 1px · gradient fade · animated draw-on-scroll · beam travelling on scroll |
| 9 | `ScrollProgressBar` | Thin top progress indicator | Options: 2px bar · dot trail · none |
| 10 | `StickySidebar` | Section nav on long scrolls | — |
| 11 | `SkipToContent` | Keyboard accessibility | Required |
| 12 | `Footer` | Legal, links, disclaimer | The disclaimer line belongs here too |

---

## 6. Navigation

| # | Component | Animation options | Source |
|---|---|---|---|
| 1 | `Navbar` | **A** floating glass pill detached at `mt-6`, `rounded-full` · **B** full-width bar that hides on scroll down and reveals on scroll up · **C** bar that shrinks and gains blur past a threshold | `landing-page-design` §B7 |
| 2 | `NavLinks` | Active indicator via shared `layoutId` highlight · underline draw · none | motion `layoutId` |
| 3 | `MobileMenuButton` | Hamburger lines **morph** into an X with rotate, never disappear | hover.dev `Hamburger Button` (free) |
| 4 | `MobileMenuOverlay` | Full-screen heavy glass (`backdrop-blur-3xl`), links stagger in from `translate-y-12 opacity-0` with 100/150/200 ms delays | `landing-page-design` §B7 |
| 5 | `MobileMenuLink` | Per-item staggered mask reveal | reactbits `Animated Content` |
| 6 | `AnchorNavRail` | Dot rail for section jumps (hero → problem → how → features → refusal → limits → FAQ) | Options: dot labels on hover · always-labelled minirail |
| 7 | `NavCTAButton` | The one persistent CTA in the navbar | uses §3 system |
| 8 | `FooterNav` | Columned link groups | — |

**Content note:** the navbar has very few real destinations (this is one page plus a demo). Decide whether
items are anchors to sections or routes into the app, because that decides whether route transitions
(§12) are needed at all.

---

## 7. Hero

| # | Component | Purpose | Animation options |
|---|---|---|---|
| 1 | `Hero` | Composition root | Options: centered stack · split with visual right · full-bleed with overlay content |
| 2 | `HeroHeading` | The thesis line | **A** word-by-word mask reveal · **B** character scramble resolving to text · **C** gradient sweep across the line · **D** typewriter · **E** spring per-word rise. Gradient on text is the one permitted gradient (`landing-page-design` §B5) |
| 3 | `HeroSubheading` | Subheadline, 680 px max | Fade-up, delayed after heading |
| 4 | `HeroCTAGroup` | Primary + secondary | Buttons use §3 |
| 5 | `HeroProofLine` | Metric strip under the CTA | Options: static numbers · `AnimatedCounter` on mount · `NumberTicker` |
| 6 | `HeroVisual` | The hero image slot | **A** animated package/film cross-section (SVG, layers assemble on load) · **B** live mini demo (§11.1) · **C** the 0.51-vs-11.67 arithmetic revealing line by line · **D** 3D film/pouch (threejs) · **E** abstract grid/beam background only |
| 7 | `HeroScrollCue` | Scroll affordance | Bouncing chevron · animated line · mouse-wheel morph |
| 8 | `HeroStatsRow` | 4 headline numbers | Counters, staggered |
| 9 | `TaglineReveal` | **Mandatory** large-type section, min two lines, words activate one at a time on scroll | `landing-page-design` §B11. Copy candidate: *"Selection today runs on analogy to a familiar product. The specification should run on arithmetic."* |

---

## 8. Backgrounds and ambient effects

Each of these is a real decision because they set the page's temperature. All from the referenced libraries.

| # | Component | Look | Source |
|---|---|---|---|
| 1 | `AuroraBackground` | Slow coloured light field | aceternity `Aurora Background` |
| 2 | `BackgroundBeams` | Animated light rays | aceternity `Background Beams` |
| 3 | `Spotlight` | Cursor or scroll-following cone | aceternity `Spotlight`, reactbits `Spotlight Card` |
| 4 | `GridBackground` / `DotGridBackground` | Static or drifting grid/dots | aceternity |
| 5 | `BeamPath` | A light travelling along an SVG path | reactbits `Beams` |
| 6 | `MetallicParticles` / `Particles` | Floating particles | reactbits |
| 7 | `NoiseOverlay` | Film grain to kill banding | local SVG/CSS |
| 8 | `Threads` / `Silk` / `Waves` | Flowing line-field shaders | reactbits (WebGL) |
| 9 | `Hyperspeed` / `LiquidChrome` | Aggressive motion backgrounds | reactbits — **recommend excluding**, contradicts the evidence-policy tone |
| 10 | `LaminateSweep` | Custom: a light sweep across stacked layer bands, echoing the barrier story | custom (SVG + gradient) |

**Closed by the "repo rules win" decision in §1.** `ui-copy-standards` §3 bans glow, heavy dropshadows
and decorative borders; `landing-page-design` §B4 bans background gradients. Aurora, beams, particles,
threads, hyperspeed and liquid chrome are therefore **out**. What survives from the table above is the
static or near-static grid, the dot grid, the noise overlay, the cursor spotlight, and the custom
`LaminateSweep` — and the spotlight counts as cursor feedback, not as ambient decoration.

---

## 9. Content sections (one component per section)

Each maps to a section in `07_LANDING/LANDING_PAGE_CONTENT.md`.

| # | Component | Content section | Notable sub-components | Animation options |
|---|---|---|---|---|
| 1 | `ProblemSection` | Problem | `QuoteBlock`, `MechanismCallout`, `FailureModeList` | Quote fade-in · failure modes stagger · animated strikethrough on "manual analysis" |
| 2 | `QuoteBlock` | Verbatim PS quotes | attribution | Options: plain blockquote · accent-bar wipe on reveal · highlight-sweep behind key phrase |
| 3 | `ChainSection` | The four-stage pipeline | `PipelineDiagram` | **A** SVG path draw-on-scroll with `stroke-dashoffset` · **B** stage-by-stage sticky scroll pin (GSAP ScrollTrigger) · **C** horizontal scroll-driven track · **D** cards flip in sequence |
| 4 | `FormulaSection` | The WVTR formula | `FormulaDisplay` | Options: static · syntax-highlight reveal · variable substitution animation showing real numbers landing in the slots |
| 5 | `SpecVsNameSection` | Specification vs. material name | `ComparisonTable` | Two-column wipe reveal · rows stagger · hover row highlight |
| 6 | `NumbersSection` | The numbers sheet | `AnimatedCounter`, `StatCard` | Counter on view · stagger · odometer roll. **Must display the source and grade next to each number** |
| 7 | `VerdictTable` | Material pass/fail table | `VerdictRow`, `MarginBadge` | Rows strike through and turn red one at a time · or a "fail" stamp drops in — decide: stamping animation vs. quiet desaturation |
| 8 | `ConditionsSpreadSection` | The 4.2× story | `SourceSplitBar`, `RatioMarker` | Two values slide apart from a common centre to reveal the ratio · animated 4.2× marker |
| 9 | `ProvenanceChainSection` | value → formula → inputs → source | `ProvenanceChain` | **A** expandable nested list · **B** SVG link lines drawing between nodes · **C** a "trace" that walks down the chain on scroll |
| 10 | `ProvenanceNode` | One link in the chain | source badge, grade, hash | Hover reveals the source record; click opens `SourceDrawer` |
| 11 | `SensitivityPanel` | 14.1 % criticality | `CriticalityBar`, `RankSurvivalBadge` | Weight slider that live-flips the top pick when dragged past 14.1 % — the single most demonstrative interaction available |
| 12 | `MethodDissentSection` | PLA vs PHB, four methods | `RankTable`, `DissentHighlight` | Toggle between methods; the disagreeing row highlights |
| 13 | `MAPSection` | Fresh produce, target vs. predicted vs. measured | `EquilibriumChart`, `TimeToEquilibrium` | Animated curve drawing to equilibrium · target line vs. predicted line diverging · the CO₂ miss called out |
| 14 | `LayerStackSection` | Laminate structure and thickness | `LayerStackDiagram`, `ResistanceShareBar` | Layers slide in from the side and stack · thickness scales physically · resistance-share bar fills |
| 15 | `RefusalSection` | Refusal as a feature | `RefusalCard`, `MissingItemList`, `PartialResultBadge` | **A** 5-field contract unfolds field by field · **B** bad-vs-good side-by-side with the bad one collapsing · **C** state catalogue as an interactive grid of the 9 statuses |
| 16 | `PersonaSection` | Four user profiles | `PersonaTabs`, `PersonaCard` | Tabs with `layoutId` indicator · or four cards that each show the refusal they hit first |
| 17 | `LimitsSection` | The nine limits | `LimitRow`, `LimitsAccordion` | Accordion with spring height · or an honest always-visible list. **Recommend always visible** — an accordion implies the limits are hidden, which contradicts the disclosure message |
| 18 | `NotNovelSection` | What is explicitly not new | `AttributionList` | Quiet fade; this section should feel deliberately understated |
| 19 | `ArchitectureSection` | The 7 ADRs | `ADRCard` | Options: cards · vertical timeline · expandable decision records |
| 20 | `SourcesSection` | 7 archived + 5 not obtained | `SourceLibraryTable`, `GradeBadge`, `HashChip` | Grade badges · copy-sha256 button · "not obtained" rows visually de-emphasised |
| 21 | `CoverageMatrixSection` | 37 PS elements mapped | `CoverageGrid` | 37-cell grid filling in on scroll · hover a cell for its mapping. Strong visual — it is literally a completeness proof |
| 22 | `RoadmapSection` | Four next steps | `TimelineRoadmap` | Progress line draws · milestones pop |
| 23 | `GlossarySection` | 62 terms | `GlossaryGrid`, `TermTooltip` | Tooltip on inline term hover across the whole page — same component reused |
| 24 | `CostFrontierSection` | Barrier vs. cost frontier | `FrontierChart`, `RequirementLine` | Curve draws; the requirement line drops in; knee marker pulses |

---

## 10. Data-display components

Several of these are the differentiators, because they visualise the payload the API returns.

| # | Component | Renders |
|---|---|---|
| 1 | `RequirementCard` | `binding_constraint`, `wvtr_required`, `otr_required`, `conditions` |
| 2 | `UnitValue` | A number and its unit as one inseparable atom — the API never encodes units in keys, so the UI must never drop them |
| 3 | `ConditionsChip` | `temp_c` / `rh_pct` / driving-force basis — the measurement-condition badge |
| 4 | `ProvenanceBadge` | `basis: USER_SUPPLIED | LITERATURE | ESTIMATE` + source id + grade |
| 5 | `DerivationAccordion` | `formula_id`, `inputs[]`, `result`, `assumptions[]` |
| 6 | `CandidateTable` | `evaluated` / `survived` / `eliminated` with constraint, required, actual, margin |
| 7 | `MarginBadge` | "6.3× too permeable", and **`conditions_comparable: false` → "indicative"**, which must be visually distinct |
| 8 | `RankTable` | Per-method ranks plus `dom` aggregate, dissent visible |
| 9 | `SensitivityPanel` | `most_critical_criterion`, `criticality_degree_pct`, `scc_order`, `rank_survival` |
| 10 | `WarningList` | The 7 warning codes, each with its meaning |
| 11 | `RefusalCard` | The full 5-field refusal contract |
| 12 | `ConfidenceNotes` | `confidence_notes[]` from the recommendation payload |
| 13 | `TrendChart` / `LineChart` / `BarChart` | Charts. Options: `recharts` · visx · hand-rolled SVG on a Motion path. **Whichever is chosen, animate path length, not re-mount** |
| 14 | `InteractiveFrontierChart` | Scatter/curve with a draggable requirement line |
| 15 | `MaterialityMatrix` | Barrier vs. recyclability — makes the "best barrier ≠ most recyclable" tension visible |
| 16 | `TemperatureFactorExplorer` | 3.08 / 2.91 / 3.05 per 15 K, as a draggable temperature slider |
| 17 | `SheetTooltip` | Explains any db column or enum on hover |
| 18 | `JSONBlock` | Pretty printed payload with syntax colouring + copy button |
| 19 | `CodeTabs` | HTTP / Python / Flutter client snippets |
| 20 | `EndpointTable` | The 9 endpoints |

---

## 11. Interactive demo components

The content is unusually demo-able because every claim is a computation. Decide how much of this ships —
each one is a real build.

| # | Component | What it does | Effort |
|---|---|---|---|
| 1 | `HeroCalculators` | Two inputs (mass, shelf life) → live required WVTR, with the formula shown substituting the values | Small |
| 2 | `RequirementCalculator` | Full `POST /requirement` — the ten inputs, unit handling, computed ceilings | Medium |
| 3 | `RecommendationDemo` | `POST /recommend` — requirement, eliminations, ranked shortlist, structure | Large |
| 4 | `SensitivitySlider` | Drag the WVPR weight; the top pick flips at 14.1 % | Small, high impact |
| 5 | `RefusalDemo` | Pick a commodity with missing data → see the real refusal payload | Small, high impact |
| 6 | `MAPEquilibriumSim` | Animate O₂/CO₂ from sealing to equilibrium, target vs. predicted | Medium |
| 7 | `PerforationDesigner` | Removed-disc area → transmission; the breathable-film path | Medium |
| 8 | `QRTracePanel` | Renders the traceability payload as the QR resolves (`TRACEABILITY_SPEC.md`) | Small |
| 9 | `LayerStackBuilder` | Add layers, see the resistance share recompute | Medium |
| 10 | `CommoditySearch` | `GET /commodities` with per-commodity completeness indicators | Small |

**Honest scoping note:** if the API does not exist yet, items 1–4 must be either mocked with clearly
labelled illustrative inputs (which the docs explicitly permit, provided the label travels — see
`OPEN_QUESTIONS.md` Q-03) or deferred. A demo that invents a number violates the project's own evidence
policy harder than it violates design taste.

---

## 12. Conversion, trust and utility

| # | Component | Purpose | Animation options |
|---|---|---|---|
| 1 | `FAQAccordion` | The 8 questions from the content doc | Spring height, chevron rotate, staggered answer lines |
| 2 | `FinalCTA` | Repeat of the hero CTA | Same treatment as hero, deliberately |
| 3 | `TrustStrip` | 9 reproduction targets · 7 archived sources · 4.2× spread | Marquee or static — decide |
| 4 | `DisclaimerBar` | The floor-line: values are published figures, not measurements of your film | Persistent sticky variant vs. footer-only |
| 5 | `ContactForm` / `RequestAccessForm` | Email + reason for access | Inline validation, error near field, morphing submit button |
| 6 | `Toast` / `Toaster` | Copy confirmations, form results | `AnimatePresence mode="popLayout"`, slide + fade |
| 7 | `Tooltip` | Term and field explanations | Delay-in, instant-out, spring |
| 8 | `Drawer` / `Sheet` | Source record, commodity detail, mobile menu | Slide + backdrop blur; drag-to-dismiss is optional |
| 9 | `Modal` / `Dialog` | Full payload view | Scale + fade from origin |
| 10 | `Popover` | Units help, method definitions | Origin-aware scale |
| 11 | `Tabs` | Method comparison, personas, payload sections | `layoutId` indicator + content cross-fade |
| 12 | `Toggle` / `Switch` | Theme, options flags | hover.dev toggles: sliding thumb with spring, or a morphing switch. Animate the thumb with `layout`, never `left` |
| 13 | `SegmentedControl` | Metric/imperial, SI units, ambient/chilled/frozen | Sliding pill via `layoutId` |
| 14 | `Tooltip` on units | Every unit is a link to its glossary entry | — |
| 15 | `CookieConsent` | If the jurisdiction requires | Slide-up |
| 16 | `NotFoundPage` | Custom branded 404 | — |
| 17 | `EmptyState` | For a commodity with no held data | Composed, never blank — "we hold no respiration parameters for this commodity; here is what would unblock it" |
| 18 | `ErrorState` | `R-07`–`R-09` | Inline, specific, never `window.alert()` |
| 19 | `Skeleton` | Loading shapes matching real layout | Shimmer, not spinner |
| 20 | `RouteTransition` | Only if there are routes | Options: none · fade · View Transitions API · Motion `AnimatePresence` |

---

## 13. Hooks and utilities

| # | Name | Purpose |
|---|---|---|
| 1 | `useTheme` | Read/write theme |
| 2 | `useReducedMotion` | Global motion gate |
| 3 | `useInView` / `useReveal` | IntersectionObserver wrapper |
| 4 | `useScrollProgress` | 0–1 progress through a section |
| 5 | `useMousePosition` | Spotlight, magnet, dot-expand |
| 6 | `useParallax` | Scroll-mapped transform |
| 7 | `useCountUp` | Stat counters, respects reduced motion |
| 8 | `useTextScramble` | Encrypt/scramble effect |
| 9 | `useWordReveal` | Per-word tagline activation (§7 item 9) |
| 10 | `useMediaQuery` | Breakpoint logic in JS |
| 11 | `useClipboard` | Copy buttons |
| 12 | `useIsomorphicLayoutEffect` | SSR safety |
| 13 | `useHotkey` | Keyboard-first navigation for the demo |
| 14 | `usePrefersContrast` | High-contrast support |
| 15 | `cn()` | `clsx` + `tailwind-merge` |
| 16 | `formatNumber(value, unit, sigFigs)` | The API returns `significant_figures`; the UI must honour it and never re-round |
| 17 | `motionTokens` | The §2 contract, exported once |

---

## 14. Library map — what to take from where

| Source | Take this | Do not take this |
|---|---|---|
| **reactbits.dev** | Text animations (Split Text, Blur Text, Scramble, Shiny Text, Count Up), `Animated Content`, `Animated List`, `Copy Button` | Hyperspeed, Liquid Chrome, Ribbons, Particles, Threads — excluded by the repo-rules decision |
| **aceternity.com** | `Bento Grid`, `Card Hover Effect`, `Tracing Beam`, `Timeline`, `Pin Container` (if the chain is pinned), `3D Card Effect` for the laminate stack, `Hero Parallax` as a structure reference | `Aurora Background`, `Background Beams`, `3D Pin`, `Globe`, `Wavy Background`, `Spotlight` as a page-wide background |
| **hover.dev — buttons** | `Draw Outline Button`, `Spotlight Button`, `Hamburger Button` (free), `Load Button`, `Copy Button`, `Encrypt Button`, `Arrow-swap` patterns | `Wet Paint`, `Neu Follow`, `Splash`, `Neubrutalism`, `Shiny Button` at full strength, `Gradient Shadow`, `AI Button` |
| **hover.dev — toggles** | Sliding-thumb switch, morphing icon toggle, segmented control, theme toggle | — |
| **21st.dev** | Button collections, navbar blocks, hero blocks, footer blocks, shadcn-registry compatible snippets, `Copy Button` | Anything whose default styling is louder than the content |
| **lightswind.com** | Component variants for forms, tables, badges, toggles, loaders | — |
| **vengenceui.com** | Variants for cards, marquees, pricing-style comparison blocks, footers | — |
| **rareui.com** | Component variants for tabs, accordions, avatars, testimonial layouts | — |
| **X / @eptwts thread** | The thread is an animation-technique reference. Treat it as a technique menu (timing curves, layered transforms, blur-on-reveal), not as copy-paste code | — |
| **`.agents/skills/micro-interaction`** | The whole §2 motion contract, `AnimatePresence` patterns, `layout`/`layoutId`, reduced-motion guard | — |
| **`.agents/skills/landing-page-design`** | Page structure (Parts A1–A8), visual system (Part B), the mandatory `TaglineReveal` | Its font ban list conflicts with any repo font choice — decide |
| **`.agents/skills/gsap-scrolltrigger-storytelling`** | Only if the four-stage chain becomes a pinned scroll scene | GSAP in a React tree without cleanup |
| **`.agents/skills/threejs-animation`, `webgl-components`** | Only for the hero visual, if 3D is chosen | 3D anywhere else |

---

## 15. Decision sheet — fill this in before building

Each row is one decision with a default suggested, so the page cannot drift.

| # | Decision | Options | Default / status |
|---|---|---|---|
| 1 | Framework | Next.js · Vite · single-page | **LOCKED — Next.js App Router** |
| 2 | Primary motion engine | Motion · GSAP · CSS · hybrid | **LOCKED — Motion** (GSAP for the pinned chain only) |
| 3 | Icon set | Lucide · Phosphor · Solar · Iconamoon | **LOCKED — Lucide**, `size={16}`, `strokeWidth={1.5}` |
| 4 | Theme modes | light+dark · dark · light | light + dark |
| 5 | Light/dark animation | icon morph · pill · view-transition wipe · cross-fade | icon morph |
| 6 | Primary button hover | A shiny (toned) · B spotlight · D slide · E draw outline · F magnet · G arrow swap · J scramble | **must be chosen** — this is the uniformity anchor. C, H, I, K, L are out under the repo-rules decision |
| 7 | Secondary button hover | border shift · tint · none | border shift |
| 8 | Reveal animation | fade+translate+blur · clip wipe · word stagger · scale+rotate | fade+translate+blur |
| 9 | Hero visual | SVG cross-section · mini demo · arithmetic reveal · background only | mini demo |
| 10 | Hero heading | word mask · scramble · gradient sweep (text only) · typewriter · spring rise | word mask |
| 11 | Background effect | none · grid · dots · spotlight · laminate sweep | **NARROWED — no aurora, beams or particles**; grid is the default |
| 12 | Glow and shadow policy | repo-quiet (1px borders + blur only) · expressive (bloom + shadows) | **LOCKED — repo-quiet** |
| 13 | Four-stage chain | path draw · sticky pin · horizontal scroll · sequential cards | path draw |
| 14 | Verdict table failure | stamp animation · quiet desaturation · strike-through | quiet desaturation |
| 15 | Limits section | always visible · accordion | always visible |
| 16 | Numbers | static · count-up · odometer | count-up |
| 17 | Demo depth | none · hero mini-calc only · requirement only · full pipeline | mini-calc only |
| 18 | Nav pattern | floating pill · hide-on-scroll bar · shrinking bar | floating pill |
| 19 | Chart library | recharts · visx · hand-rolled SVG | hand-rolled SVG |
| 20 | Icon stroke width | 1.5 · 1.75 | **LOCKED — 1.5** |
| 21 | Accent use | single accent on active states only · semantic status colours only | **LOCKED — semantic status colours only** (refusal / error / pass-fail), plus one accent for active nav |
| 22 | Scrolling story | single-direction page · pinned hero · pinned pipeline only | single-direction |

---

## 16. Component count

| Group | Count |
|---|---|
| Motion / theme foundation | 8 |
| Button system | 9 |
| Layout and structure | 12 |
| Navigation | 8 |
| Hero | 9 |
| Backgrounds and effects | 10 |
| Content sections | 24 |
| Data display | 20 |
| Interactive demo | 10 |
| Conversion / trust / utility | 20 |
| Hooks and utilities | 17 |
| **Total candidate components** | **147** |

Realistically, roughly **45 to 60** ship. The rest are variants and reuse, not separate files. The number
above is deliberately unflattened so nothing is lost at decision time.
