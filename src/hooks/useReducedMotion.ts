import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const supported = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribe(onChange: () => void) {
  if (!supported()) return () => {};
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * useReducedMotion: single source of truth for motion gating (R5.11, R8.6, R4.10).
 *
 * Follows the system setting as it changes. On the server, and for the first client render of
 * pre-rendered HTML, it answers false so both sides produce the same markup.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => supported() && window.matchMedia(QUERY).matches, () => false);
}
