import * as React from "react";

/**
 * The whole site is one cream card sitting on a warm grey field, with soft
 * blurred shapes behind it. This is the reference's core structural move and it
 * is what makes the page read as a designed object rather than a web page.
 *
 * The top edge is flush so the sticky header aligns exactly with the card's top
 * rather than floating in the gutter.
 */
export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-svh bg-field">
      {/* Soft depth behind the card. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-[18%] -left-[12%] size-[46rem] rounded-full opacity-70 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--field-2) 92%, white) 0%, transparent 68%)",
          }}
        />
        <div
          className="absolute -right-[16%] top-[38%] size-[40rem] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--accent) 9%, var(--field-2)) 0%, transparent 66%)",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1680px] px-0 pb-0 sm:px-3 lg:px-5 lg:pb-5">
        <div className="relative bg-bg sm:rounded-frame sm:border sm:border-line">
          {children}
        </div>
      </div>
    </div>
  );
}
