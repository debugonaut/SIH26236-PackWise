"use client";

import * as React from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

import { resolvePackSpec, type Look, type PackSpec } from "@/lib/pack-preview";

/* ---------------------------------------------------------------------------
   PackagePreviewScene — the 3D half of the pack preview.

   Every shape is built from primitives and procedural geometry. There are no
   .glb/.obj files and no texture images, so nothing here can 404, and the whole
   scene is one small module loaded on demand (see package-preview.tsx).

   This is an illustration, not a drawing: a rough stand-in for "a pouch", "a
   bottle", "a tray". The caption says so, and the scene stays deliberately
   cheap — a handful of low-poly meshes, one soft shadow, no post-processing —
   so it can hold 60 fps on a mid-range phone.
--------------------------------------------------------------------------- */

export type PreviewScheme = "light" | "dark";

/* Framed around the tallest pack, which is 1.9 units: at this distance and
   field of view the visible height is about 2.35, so nothing is cropped and
   nothing is lost in the middle of the frame. A long lens at a distance also
   keeps the perspective flat, which is what stops a pouch looking distorted. */
const CAMERA = { position: [2.71, 2.3, 3.47] as [number, number, number], fov: 30 };
/**
 * The packs are drawn with their base on y = 0, so the orbit looks a little
 * above the floor — the middle of a stand-up pouch, which is the tallest shape
 * in the set and therefore the one that sets the framing.
 */
const TARGET_Y = 0.95;
/** How long auto-rotation stays off after the user lets go. */
const RESUME_MS = 6000;

/* --------------------------------------------------------------- surfaces */

/**
 * One physical material for every finish. Transparent looks are real
 * `transparent` materials rather than glass with refraction: a transmission
 * pass costs an extra render of the whole scene, which is exactly the kind of
 * thing that falls over on a cheap phone.
 */
function Surface({ look }: { look: Look }) {
  return (
    <meshPhysicalMaterial
      color={look.color}
      roughness={look.roughness}
      metalness={look.metalness}
      envMapIntensity={look.envMapIntensity}
      clearcoat={look.clearcoat ?? 0}
      clearcoatRoughness={look.clearcoatRoughness ?? 0.1}
      transparent={look.opacity !== undefined}
      opacity={look.opacity ?? 1}
      emissive={look.emissive ?? "#000000"}
      emissiveIntensity={look.emissiveIntensity ?? 0}
      side={look.doubleSide ? THREE.DoubleSide : THREE.FrontSide}
    />
  );
}

/* ----------------------------------------------------------------- shapes */

/** A knurled seal ridge, drawn as a bar with five raised lines across it. */
function CrimpedEnd({ x, look }: { x: number; look: Look }) {
  return (
    <group position={[x, 0.6, 0]}>
      <mesh>
        <boxGeometry args={[0.07, 1.16, 0.54]} />
        <Surface look={look} />
      </mesh>
      {[-0.42, -0.21, 0, 0.21, 0.42].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[0.09, 0.04, 0.56]} />
          <Surface look={look} />
        </mesh>
      ))}
    </group>
  );
}

function PillowPouch({ look, crimped }: { look: Look; crimped: boolean }) {
  return (
    <group>
      <RoundedBox args={[1.62, 1.18, 0.5]} radius={0.22} smoothness={4} position={[0, 0.6, 0]}>
        <Surface look={look} />
      </RoundedBox>
      {crimped && (
        <>
          <CrimpedEnd x={-0.81} look={look} />
          <CrimpedEnd x={0.81} look={look} />
        </>
      )}
    </group>
  );
}

/** Body, gusseted base, and the flat top seal. */
function StandUpPouch({ look }: { look: Look }) {
  return (
    <group>
      <RoundedBox args={[1.34, 0.5, 0.98]} radius={0.14} smoothness={4} position={[0, 0.24, 0]}>
        <Surface look={look} />
      </RoundedBox>
      <RoundedBox args={[1.5, 1.45, 0.52]} radius={0.16} smoothness={4} position={[0, 1.06, 0]}>
        <Surface look={look} />
      </RoundedBox>
      <mesh position={[0, 1.83, 0]}>
        <boxGeometry args={[1.16, 0.1, 0.16]} />
        <Surface look={look} />
      </mesh>
    </group>
  );
}

function Bottle({ look, cap }: { look: Look; cap: Look }) {
  return (
    <group>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 1.3, 40]} />
        <Surface look={look} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.2, 0.43, 0.26, 40]} />
        <Surface look={look} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.12, 32]} />
        <Surface look={look} />
      </mesh>
      <mesh position={[0, 1.73, 0]}>
        <cylinderGeometry args={[0.235, 0.235, 0.15, 32]} />
        <Surface look={cap} />
      </mesh>
    </group>
  );
}

/** Tray plus a lid hinged at the back, lifted enough to read as two parts. */
function Clamshell({ look }: { look: Look }) {
  return (
    <group>
      <RoundedBox args={[1.5, 0.34, 1.05]} radius={0.07} smoothness={4} position={[0, 0.17, 0]}>
        <Surface look={look} />
      </RoundedBox>
      <group position={[0, 0.34, -0.52]} rotation={[-0.62, 0, 0]}>
        <RoundedBox args={[1.46, 0.14, 0.98]} radius={0.06} smoothness={4} position={[0, 0.07, 0.5]}>
          <Surface look={look} />
        </RoundedBox>
      </group>
    </group>
  );
}

function TrayWithCling({ look, tray }: { look: Look; tray: Look }) {
  return (
    <group>
      <RoundedBox args={[1.5, 0.46, 1.06]} radius={0.08} smoothness={4} position={[0, 0.23, 0]}>
        <Surface look={tray} />
      </RoundedBox>
      {/* A film has no back face, so it needs both of them drawn. */}
      <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.66, 1.18]} />
        <Surface look={look} />
      </mesh>
    </group>
  );
}

function FlatThreeSeal({ look }: { look: Look }) {
  return (
    <group>
      <RoundedBox args={[1.36, 1.72, 0.18]} radius={0.05} smoothness={4} position={[0, 0.86, 0]}>
        <Surface look={look} />
      </RoundedBox>
      {[-0.665, 0.665].map((x) => (
        <mesh key={x} position={[x, 0.86, 0]}>
          <boxGeometry args={[0.07, 1.68, 0.21]} />
          <Surface look={look} />
        </mesh>
      ))}
      <mesh position={[0, 1.685, 0]}>
        <boxGeometry args={[1.4, 0.07, 0.21]} />
        <Surface look={look} />
      </mesh>
    </group>
  );
}

/** A laminate in cross-section: horizontal slabs, outer face on top. */
function LayerStack({ stack }: { stack: { thickness: number; look: Look }[] }) {
  const gap = 0.03;
  const total = stack.reduce((sum, layer) => sum + layer.thickness, 0) + gap * (stack.length - 1);
  let top = total;
  const placed = stack.map((layer) => {
    const y = top - layer.thickness / 2;
    top -= layer.thickness + gap;
    return { ...layer, y };
  });

  return (
    <group>
      {placed.map((layer, index) => (
        <mesh key={index} position={[0, layer.y, 0]}>
          <boxGeometry args={[1.55, layer.thickness, 0.42]} />
          <Surface look={layer.look} />
        </mesh>
      ))}
    </group>
  );
}

function PackShape({ spec }: { spec: PackSpec }) {
  const accent = spec.accent ?? spec.look;
  switch (spec.format) {
    case "bottle":
      return <Bottle look={spec.look} cap={accent} />;
    case "clamshell":
      return <Clamshell look={spec.look} />;
    case "tray-cling":
      return <TrayWithCling look={spec.look} tray={accent} />;
    case "flat-3-seal":
      return <FlatThreeSeal look={spec.look} />;
    case "stand-up":
      return <StandUpPouch look={spec.look} />;
    case "pillow-crimped":
      return <PillowPouch look={spec.look} crimped />;
    case "layer-stack":
      return <LayerStack stack={spec.stack ?? [{ thickness: 0.7, look: spec.look }]} />;
    case "pillow":
    default:
      return <PillowPouch look={spec.look} crimped={false} />;
  }
}

/* --------------------------------------------------------------- lighting */

/**
 * A three-light studio plus a small procedural environment. The environment is
 * built in-scene from Lightformers rather than loaded from an HDR file, so the
 * metalized finishes have something to reflect without a network fetch.
 */
function Studio({ scheme }: { scheme: PreviewScheme }) {
  const dark = scheme === "dark";
  return (
    <>
      <hemisphereLight args={["#ffffff", dark ? "#2a211b" : "#c9c3bb", dark ? 0.4 : 0.6]} />
      <directionalLight position={[4.5, 6, 4]} intensity={dark ? 2.6 : 2.1} />
      <directionalLight position={[-5, 2, -2.5]} intensity={dark ? 0.9 : 0.6} />
      <directionalLight position={[0, 1.5, -6]} intensity={dark ? 1.1 : 0.4} />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={dark ? 5 : 3.4}
          position={[0, 4, 1]}
          scale={[7, 4, 1]}
          target={[0, TARGET_Y, 0]}
        />
        <Lightformer
          form="rect"
          intensity={dark ? 2.4 : 1.6}
          position={[-4, 1.5, 2]}
          scale={[3, 5, 1]}
          target={[0, TARGET_Y, 0]}
        />
        <Lightformer
          form="rect"
          intensity={dark ? 2 : 1.3}
          position={[4, 1, -2]}
          scale={[3, 5, 1]}
          target={[0, TARGET_Y, 0]}
        />
      </Environment>
    </>
  );
}

/**
 * Writes a soft circular pool into a canvas, brightest in the middle and
 * fading to nothing at the rim. Generated rather than loaded, so there is still
 * no image file anywhere in this component.
 */
function makePoolTexture(): THREE.CanvasTexture | null {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const pool = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  pool.addColorStop(0, "rgba(255,255,255,0.72)");
  pool.addColorStop(0.45, "rgba(255,255,255,0.45)");
  pool.addColorStop(0.75, "rgba(255,255,255,0.14)");
  pool.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = pool;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * The surface the pack stands on.
 *
 * A pack floating in a void reads as a rendering bug, and the contact shadow
 * has to fall on something: drei's contact shadow is a black footprint directly
 * under the object, so against the card's own near-black it is drawn and
 * invisible. This is a pool of light rather than a plate — it fades out before
 * it reaches the card's edge, so it reads as light on the card and not as a
 * panel sitting inside it. Unlit on purpose: a lit floor under a key light this
 * strong renders several stops brighter than it should and washes the card out.
 */
function Floor({ scheme }: { scheme: PreviewScheme }) {
  const dark = scheme === "dark";
  const texture = React.useMemo(() => makePoolTexture(), []);

  React.useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} renderOrder={-1}>
      <circleGeometry args={[9, 64]} />
      <meshBasicMaterial
        color={dark ? "#6f6455" : "#c8c1b5"}
        map={texture}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Frees the geometry and materials this scene built, on the way out.
 *
 * react-three-fiber already disposes what it created when a component
 * unmounts, and that is what normally does the work here. This sweeps whatever
 * is left in the scene as a safety net, because the moment that matters is a
 * person leaving the results screen on a phone, and GPU memory that is not
 * released then is not released until the tab closes. The renderer itself is
 * left to react-three-fiber, which owns it.
 */
function Teardown() {
  const scene = useThree((state) => state.scene);

  React.useEffect(() => {
    const root = scene;
    return () => {
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material?.dispose();
      });
    };
  }, [scene]);

  return null;
}

/**
 * Renders one frame whenever the format changes. With `frameloop="demand"` (the
 * reduced-motion path, where nothing rotates) a single-shot pass such as the
 * contact shadow or the environment would otherwise be left waiting for a frame
 * that never comes.
 */
function Redraw({ signal }: { signal: unknown }) {
  const invalidate = useThree((state) => state.invalidate);
  React.useEffect(() => {
    invalidate();
  }, [invalidate, signal]);
  return null;
}

/* ------------------------------------------------------------------ scene */

export default function PackagePreviewScene({
  material,
  scheme,
  autoRotate,
}: {
  material: string;
  scheme: PreviewScheme;
  autoRotate: boolean;
}) {
  const spec = React.useMemo(() => resolvePackSpec(material), [material]);
  const dark = scheme === "dark";
  const [held, setHeld] = React.useState(false);
  const resume = React.useRef<number | null>(null);
  const holder = React.useRef<HTMLDivElement>(null);

  /* Wheel is the one gesture that must not reach OrbitControls: a page that
     cannot be scrolled by rolling over the picture is a page that feels stuck.
     The listener is on the capture phase of the wrapper, so it runs before the
     canvas's own — which is the only place a wheel handler can still be
     stopped. Pinch and drag still zoom and orbit, and the page scrolls because
     nothing is preventDefault-ed. */
  React.useEffect(() => {
    const node = holder.current;
    if (!node) return;
    const blockWheel = (event: WheelEvent) => event.stopPropagation();
    node.addEventListener("wheel", blockWheel, { capture: true, passive: false });
    return () => node.removeEventListener("wheel", blockWheel, { capture: true });
  }, []);

  React.useEffect(() => {
    return () => {
      if (resume.current !== null) window.clearTimeout(resume.current);
    };
  }, []);

  const rotating = autoRotate && !held;

  return (
    <div ref={holder} className="h-full w-full cursor-grab active:cursor-grabbing">
      <Canvas
        dpr={[1, 2]}
        frameloop={rotating ? "always" : "demand"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={CAMERA}
      >
        <Studio scheme={scheme} />
        <Floor scheme={scheme} />

        <group key={spec.format}>
          <PackShape spec={spec} />
        </group>

        <ContactShadows
          key={`${spec.format}-${scheme}`}
          position={[0, 0.004, 0]}
          /* `scale` is the width of the shadow map in world units and `blur`
             is in texels of that map, so a penumbra wide enough to be seen
             spilling past the pack needs both of them large. */
          scale={5.5}
          blur={6}
          far={2}
          resolution={256}
          frames={1}
          opacity={dark ? 0.85 : 0.5}
          color="#000000"
          renderOrder={1}
        />

        <Redraw signal={`${spec.format}-${scheme}`} />
        <Teardown />

        <OrbitControls
          makeDefault
          target={[0, TARGET_Y, 0]}
          enablePan={false}
          enableZoom
          zoomSpeed={0.6}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.85}
          minDistance={3.2}
          maxDistance={9}
          minPolarAngle={0.5}
          maxPolarAngle={1.48}
          autoRotate={rotating}
          autoRotateSpeed={0.9}
          onStart={() => {
            if (resume.current !== null) window.clearTimeout(resume.current);
            resume.current = null;
            setHeld(true);
          }}
          onEnd={() => {
            if (resume.current !== null) window.clearTimeout(resume.current);
            resume.current = window.setTimeout(() => setHeld(false), RESUME_MS);
          }}
        />
      </Canvas>
    </div>
  );
}
