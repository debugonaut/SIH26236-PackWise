"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { Package } from "@/components/ui/icon";
import { resolvePackSpec } from "@/lib/pack-preview";

/* ---------------------------------------------------------------------------
   PackagePreview — "what would this actually look like?"

   The engine answers in numbers, and a person who is not a packaging engineer
   cannot picture 0.51 g/m²/day. So the top pick gets a rough picture of the
   pack next to its numbers.

   Two things matter more than the picture itself, because this is the one part
   of the screen that could break it:

   1. It must never take the results screen down with it. three.js is roughly
      600 kB, WebGL is missing on some devices, and a driver can fail on a
      perfectly good machine. So the scene is code-split, probe-gated and
      wrapped in an error boundary, and the fallback is a plain tile that says
      the same thing in words.
   2. It must not cost the first paint. Nothing here touches three.js until the
      component has mounted in a browser, so the server render — and every
      render of the results list — ships no renderer at all.
--------------------------------------------------------------------------- */

const PreviewScene = React.lazy(() => import("@/components/dashboard/package-preview-canvas"));

/* Copy is kept in English constants rather than in messages/*.json: the
   caption has to name a material exactly as the engine returned it, and these
   are three sentences in a demonstration feature. Moving them into the message
   files is a one-file change per locale when the copy is settled. */
const FINE_PRINT = "Illustrative preview. Shape and finish only, not exact dimensions.";
const DRAG_HINT = "Drag to rotate";

/** Real WebGL support, not a user-agent guess. */
function hasWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * The theme the preview is actually sitting on.
 *
 * The dashboard's scroll pane carries a `dark` class of its own, so the styled
 * theme from the provider can disagree with the surface behind the canvas —
 * which is why this reads the resolved `--bg` off the element instead of asking
 * the provider. Whatever the surrounding surface is, the studio light and the
 * shadow are picked to match it.
 */
function useEffectiveScheme(ref: React.RefObject<HTMLElement | null>): "light" | "dark" {
  const [scheme, setScheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    const read = () => {
      const node = ref.current;
      if (!node) return;
      const value = getComputedStyle(node).getPropertyValue("--bg").trim();
      const rgb = parseHex(value);
      if (!rgb) return;
      const [r, g, b] = rgb;
      // Rec. 709 relative luminance, on the 0-255 components.
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      setScheme(luminance < 0.4 ? "dark" : "light");
    };

    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    return () => observer.disconnect();
  }, [ref]);

  return scheme;
}

/** `#abc` / `#aabbcc` → components, or null if it is some other colour syntax. */
function parseHex(value: string): [number, number, number] | null {
  const hex = value.replace("#", "").trim();
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(hex)) return null;
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function PreviewSkeleton() {
  return (
    <div className="grid h-full w-full place-items-center bg-surface-3/40 motion-safe:animate-pulse">
      <span className="flex items-center gap-2 text-[11px] font-medium text-fg-subtle">
        <Package size={14} />
        Loading preview…
      </span>
    </div>
  );
}

/** The words-only version, for a device that cannot draw the scene. */
function StaticTile({ commonName }: { commonName: string }) {
  return (
    <div className="grid h-full w-full place-items-center px-6">
      <span className="flex flex-col items-center gap-2 text-center">
        <Package size={34} strokeWidth={1.25} className="text-fg-subtle" />
        <span className="text-[12px] font-semibold text-fg">{commonName}</span>
        <span className="text-[11px] text-fg-subtle">
          The 3D preview needs WebGL, which this device does not have. The
          recommendation itself is unaffected.
        </span>
      </span>
    </div>
  );
}

/** A failed scene is a broken picture, never a broken answer. */
class SceneBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[PackagePreview] the 3D scene failed; showing the static tile instead.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function PackagePreview({
  material,
  commonName,
  className,
}: {
  /** The engine's technical material name, e.g. "Metalized BOPP". */
  material: string;
  /** The plain-language name shown in bold under the picture. */
  commonName: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const holder = React.useRef<HTMLDivElement>(null);
  const scheme = useEffectiveScheme(holder);
  const spec = React.useMemo(() => resolvePackSpec(material), [material]);
  /* Browser-only: the probe needs a document, and three.js never enters the
     server bundle. */
  const [supported, setSupported] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    setSupported(hasWebGL());
  }, []);

  return (
    <figure
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-2/60",
        className,
      )}
    >
      <div ref={holder} className="relative h-[230px] w-full sm:h-[300px]">
        {supported === true ? (
          <SceneBoundary fallback={<StaticTile commonName={commonName} />}>
            <React.Suspense fallback={<PreviewSkeleton />}>
              <PreviewScene material={material} scheme={scheme} autoRotate={!reduced} />
            </React.Suspense>
          </SceneBoundary>
        ) : supported === false ? (
          <StaticTile commonName={commonName} />
        ) : (
          <PreviewSkeleton />
        )}

        {supported === true && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-2 right-3 text-[10px] font-medium uppercase tracking-[0.14em] text-fg-subtle"
          >
            {DRAG_HINT}
          </span>
        )}
      </div>

      <figcaption className="flex flex-col gap-1 border-t border-line/60 px-4 py-3">
        <span className="text-[13px] font-bold leading-tight text-fg">{commonName}</span>
        <span className="text-[11px] leading-tight text-fg-muted">{material}</span>
        {spec.note && (
          <span className="mt-0.5 text-[10.5px] leading-relaxed text-fg-subtle">{spec.note}</span>
        )}
        <span className="mt-1 text-[10px] leading-relaxed text-fg-subtle">{FINE_PRINT}</span>
      </figcaption>
    </figure>
  );
}
