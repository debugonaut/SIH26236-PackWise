import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Honour the API's `significant_figures` field; the UI must never re-round. */
export function withUnit(value: string, unit: string) {
  return { value, unit };
}
