"use client";

import * as React from "react";

/**
 * A `useRef`-like function that lazily initializes the ref value.
 */
export function useLazyRef<T>(fn: () => T): React.RefObject<T> {
  const ref = React.useRef<T | null>(null);

  if (ref.current === null) {
    ref.current = fn();
  }

  return ref as React.RefObject<T>;
}
