"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface ComparisonSliderProps extends React.HTMLAttributes<HTMLDivElement> {
  beforeImage: string;
  afterImage: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
  className?: string;
}

export function ComparisonSlider({
  beforeImage,
  afterImage,
  beforeAlt = "Before comparison",
  afterAlt = "After comparison",
  beforeLabel = "Before",
  afterLabel = "After",
  initialPosition = 50,
  className,
  ...props
}: ComparisonSliderProps) {
  const [position, setPosition] = React.useState(initialPosition);
  const [isDragging, setIsDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const updatePosition = React.useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const offsetX = clientX - rect.left;
    const percentage = (offsetX / rect.width) * 100;
    setPosition(Math.min(Math.max(percentage, 0), 100));
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((prev) => Math.max(prev - step, 0));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((prev) => Math.min(prev + step, 100));
    }
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      aria-valuenow={Math.round(position)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Comparison slider"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "group relative select-none overflow-hidden rounded-2xl border border-line bg-black shadow-2xl",
        isDragging ? "cursor-ew-resize" : "cursor-ew-resize",
        className
      )}
      {...props}
    >
      {/* After Image (Right / Underneath) */}
      <div className="absolute inset-0 size-full">
        <Image
          src={afterImage}
          alt={afterAlt}
          fill
          sizes="(max-width: 1200px) 100vw, 1100px"
          className="object-cover"
          priority
        />
        {afterLabel && (
          <div className="absolute bottom-5 right-5 z-10 pointer-events-none">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {afterLabel}
            </span>
          </div>
        )}
      </div>

      {/* Before Image (Left / Clipped Overlay) */}
      <div
        className="absolute inset-0 size-full will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeImage}
          alt={beforeAlt}
          fill
          sizes="(max-width: 1200px) 100vw, 1100px"
          className="object-cover"
          priority
        />
        {beforeLabel && (
          <div className="absolute bottom-5 left-5 z-10 pointer-events-none">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-red-400" />
              {beforeLabel}
            </span>
          </div>
        )}
      </div>

      {/* Divider Bar & Minimal Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        style={{ left: `${position}%` }}
      >
        {/* Hairline Divider */}
        <div className="h-full w-px bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.6)]" />

        {/* Minimal React Bits Handle */}
        <div className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white shadow-xl backdrop-blur-md transition-transform duration-150 group-hover:scale-105">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18-6-6 6-6" />
            <path d="m15 6 6 6-6 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
