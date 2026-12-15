"use client";

import * as React from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/**
 * Keeps a stable ref that always points at the latest value of `value`,
 * so callbacks can read current props without re-creating themselves.
 */
export function useAsRef<T>(value: T) {
  const ref = React.useRef(value);

  useIsomorphicLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
}
