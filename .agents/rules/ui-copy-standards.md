# Geospatial Intelligence UI/UX & Architecture Standards

## 1. Zero Emoji & Vector-Only Iconography
- **Strictly Banned:** All emojis (e.g. 🔥, 🌲, 🌾, 🏭, ⚡, ⚠️).
- **Required:** Lucide React SVG icons only (e.g. `<Flame />`, `<Layers />`, `<Crosshair />`, `<Satellite />`, `<Compass />`, `<Sun />`, `<Moon />`, `<Info />`, `<X />`).
- **Icon Sizing:** Clean 16px size (`size={16}`), thin stroke width (`strokeWidth={1.5}` or `1.75`).

## 2. Canvas Primacy (The Kepler.gl Principle)
- **100% Canvas Ownership:** The map owns 100vw × 100vh. No top navbar or footer pushes or shrinks the map canvas.
- **Floating Overlays Only:** All navigation, filters, metrics, and tools exist as floating overlays positioned over the map.
- **Panel Exclusivity:** At most one left-side flyout panel is open at any time. Clicking outside (on the map canvas) closes open panels.

## 3. NASA / ESA Simplicity & Visual Restraint
- **Zero Chrome Glow:** Glow effects, heavy dropshadows, and decorative borders are banned. Separation is achieved strictly through clean 1px borders (`border border-white/10`) and glassmorphic backdrops (`bg-slate-900/85 backdrop-blur-md`).
- **Single Accent Color:** Active/selected icon states use Orange `#f97316` exclusively. Chrome never uses random colors.
- **Colors are Data, Not Decoration:** Classification colors (Red, Amber, Purple, Yellow, Slate) appear *only* on map coordinate markers and status dots — never on borders, titles, or backgrounds.
- **Quiet Numbers:** Counts and metrics are right-aligned, monospaced (`font-mono`), and muted — never rendered inside loud colored badges.

## 4. Four-Zone Spatial Layout
- **Zone 1 (Top-Left):** Brand identity strip (`Flame` icon + `THERMALWATCH AI` + `2024 BENCHMARK` status pill).
- **Zone 2 (Left Floating Strip):** Vertical 48px mission icon strip (`Crosshair` Target Jumps, `Layers` Class Filter, `Satellite` Feed Source, `Map` Basemap) with slide-in drawer panels (280px).
- **Zone 3 (Right Floating Strip):** Vertical utility icon strip (`ZoomIn`, `ZoomOut`, `Compass` Recenter, `Sun`/`Moon` Theme, `Info` System specs).
- **Zone 4 (Bottom-Left):** Quiet scientific attribution & credits linking to `/credits.html`.
- **Zone 5 (Right Drawer):** Hotspot Anomaly Inspector sliding in from right on coordinate click.
