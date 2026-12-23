"use client";

import type { ReactNode } from "react";
import { useLenis } from "@/shared/motion/SmoothScroll";

/** Link to a category further down the page; glides there when smooth scrolling is on. */
export function CategoryLink({ category, className, children }: { category: string; className?: string; children: ReactNode }) {
  const lenis = useLenis();
  return (
    <a
      href={`#${category}`}
      className={className}
      onClick={(e) => {
        const target = document.getElementById(category);
        if (!lenis.current || !target || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        window.history.pushState(null, "", `#${category}`);
        lenis.current.scrollTo(target, { duration: 1.6 });
        target.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
