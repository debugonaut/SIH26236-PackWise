"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "@/components/ui/icon";

/* ---------------------------------------------------------------------------
   One button. One hover language. One motion contract.

   Retargeted to the vacuum-seal reference: a solid block of colour, uppercase
   tracked label, a flat unblurred offset shadow. The shadow is the interaction —
   pressing moves the block into its own shadow until it sits flat.

   Hover treatments, all derived from hover.dev component families:
     press      hard shadow collapses as the block moves into it
     draw       the outline draws itself around the block
     spotlight  a soft highlight follows the cursor
     magnet     the label drifts toward the cursor
     arrow      the trailing arrow swaps out for a fresh one
     tint       a plain background swell
--------------------------------------------------------------------------- */

const button = cva(
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold uppercase tracking-[0.1em] transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-enter disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "border border-accent-deep bg-accent text-accent-fg shadow-[4px_4px_0_0_var(--accent-deep)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--accent-deep)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--accent-deep)]",
        secondary:
          "border border-line-strong bg-surface text-fg shadow-[4px_4px_0_0_var(--hard-shadow)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--hard-shadow)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        outline:
          "border border-line-strong bg-transparent text-fg hover:border-fg hover:bg-accent-soft",
        ghost:
          "border border-transparent bg-transparent text-fg-muted hover:bg-surface-2 hover:text-fg",
        quiet:
          "border border-transparent bg-transparent px-0 text-accent hover:text-accent-deep tracking-[0.1em]",
      },
      size: {
        sm: "h-9 px-3.5 text-[11px]",
        md: "h-11 px-5 text-xs",
        lg: "h-13 px-7 text-[13px]",
      },
      full: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", full: false },
  },
);

type ButtonBaseProps = VariantProps<typeof button> & {
  hover?: "press" | "draw" | "spotlight" | "magnet" | "arrow" | "tint" | "none";
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  showArrow?: boolean;
  loading?: boolean;
  href?: string;
  target?: string;
  rel?: string;
};

type ButtonProps = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps>;

const RECT_RADIUS = 8;

function DrawOutline() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-accent opacity-0 transition-opacity duration-200 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100"
    >
      <rect
        x="0.75"
        y="0.75"
        width="calc(100% - 1.5px)"
        height="calc(100% - 1.5px)"
        rx={RECT_RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        className="transition-[stroke-dashoffset] duration-[650ms] ease-fluid group-hover/btn:[stroke-dashoffset:0] group-focus-visible/btn:[stroke-dashoffset:0]"
      />
    </svg>
  );
}

function SpotlightLayer() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover/btn:opacity-100"
      style={{
        background:
          "radial-gradient(150px circle at var(--btn-x, 50%) var(--btn-y, 50%), color-mix(in oklab, var(--accent) 22%, transparent), transparent 72%)",
      }}
    />
  );
}

export function Button({
  className,
  variant = "primary",
  size,
  full,
  hover,
  iconLeft,
  iconRight,
  showArrow,
  loading,
  href,
  target,
  rel,
  children,
  disabled,
  onPointerMove,
  ...props
}: ButtonProps) {
  const reduced = useReducedMotion();
  const treatment =
    hover ??
    (variant === "primary" ? "press" : variant === "outline" ? "draw" : variant === "ghost" || variant === "quiet" ? "tint" : "press");

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 400, damping: 30 });
  const sy = useSpring(my, { stiffness: 400, damping: 30 });

  const applyPointer = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    if (treatment === "spotlight") {
      event.currentTarget.style.setProperty("--btn-x", `${px}px`);
      event.currentTarget.style.setProperty("--btn-y", `${py}px`);
    }
    if (treatment === "magnet" && !reduced) {
      mx.set((px - rect.width / 2) * 0.26);
      my.set((py - rect.height / 2) * 0.32);
    }
  };

  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const inner = (
    <>
      {iconLeft}
      <motion.span
        className="relative z-10 inline-flex items-center gap-2"
        style={treatment === "magnet" ? { x: sx, y: sy } : undefined}
      >
        {loading ? (
          <>
            <span
              aria-hidden
              className="size-3.5 animate-spin rounded-full border-[1.5px] border-current border-t-transparent"
            />
            Working
          </>
        ) : (
          children
        )}
      </motion.span>
      {iconRight}
      {showArrow && (
        <span aria-hidden className="relative z-10 grid size-4 place-items-center overflow-hidden">
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="col-start-1 row-start-1 transition-transform duration-[450ms] ease-fluid group-hover/btn:translate-x-5"
          />
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="col-start-1 row-start-1 -translate-x-5 transition-transform duration-[450ms] ease-fluid group-hover/btn:translate-x-0"
          />
        </span>
      )}
      {treatment === "spotlight" && <SpotlightLayer />}
      {treatment === "draw" && <DrawOutline />}
      {treatment === "tint" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 scale-x-0 rounded-lg bg-accent-soft transition-transform duration-300 ease-enter group-hover/btn:scale-x-100 group-focus-visible/btn:scale-x-100"
        />
      )}
    </>
  );

  const classes = cn(button({ variant, size, full }), className);

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        className={classes}
        onPointerMove={(event) => {
          applyPointer(event);
          onPointerMove?.(event as unknown as React.PointerEvent<HTMLButtonElement>);
        }}
        onPointerLeave={reset}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onPointerMove={(event) => {
        applyPointer(event);
        onPointerMove?.(event);
      }}
      onPointerLeave={reset}
      {...props}
    >
      {inner}
    </button>
  );
}
