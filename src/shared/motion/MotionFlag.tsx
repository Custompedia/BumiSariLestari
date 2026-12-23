"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** Adds `motion` to <html> before first paint so opening animations start hidden (see globals.css). */
const MOTION_FLAG = `if(!matchMedia("${REDUCED}").matches)document.documentElement.classList.add("motion")`;

const noop = () => () => {};

/**
 * Inline script in the server HTML, so it runs while the page is parsed, before
 * first paint and before hydration. React never executes scripts it creates on
 * the client (and warns about them), so on the client this renders nothing.
 * Switching EN/ID remounts the root layout, and React then resets every
 * attribute on <html>: the layout effect puts the class back before paint.
 */
export function MotionFlag() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  useLayoutEffect(() => {
    if (!matchMedia(REDUCED).matches) document.documentElement.classList.add("motion");
  }, []);
  if (hydrated) return null;
  return <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />;
}
