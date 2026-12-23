"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Horizontally scrollable map on narrow screens. Starts centred on Central Java so the
 * Singapore route is in view. It is a tab stop only while it actually scrolls, so keyboard
 * users can pan it on phones without an empty stop on wider screens. No
 * data-lenis-prevent here: it would switch the smooth scroll off over the whole map.
 */
export function MapScroller({ focusX, label, children }: { focusX: number; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollLeft = Math.min(Math.max(focusX * el.scrollWidth - el.clientWidth / 2, 0), Math.max(max, 0));
  }, [focusX]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      el.tabIndex = el.scrollWidth > el.clientWidth ? 0 : -1;
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} role="region" aria-label={label} className="overflow-x-auto lg:overflow-visible">
      {children}
    </div>
  );
}
