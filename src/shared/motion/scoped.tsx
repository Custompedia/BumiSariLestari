"use client";

import { useRef, type ReactNode } from "react";
import { prefersReducedMotion, useGSAP } from "./gsap";
import { whenIntroOpen } from "./intro";
import { inOrder } from "./queue";

type Props = {
  /** Root element of the section (default: <section>). */
  as?: "section" | "div" | "footer";
  id?: string;
  className?: string;
  children: ReactNode;
};

type Options = {
  /**
   * Only for the section at the very top of a page: skip the queue and run as
   * soon as the loader lifts (in the same commit if it already has).
   */
  immediate?: boolean;
};

/**
 * Builds the client half of an animated section. The markup stays in a
 * Server Component and is passed in as `children`; only this wrapper ships
 * to the browser. Selector strings inside `setup` are scoped to the root and
 * everything it creates is reverted on unmount. Visitors who prefer reduced
 * motion get the server-rendered section untouched. `lead` is how long, in
 * seconds, the loader still covers an `immediate` section (0 without a loader).
 */
export function scoped(setup: (root: HTMLElement, lead: number) => void | (() => void), { immediate }: Options = {}) {
  return function Scoped({ as: Tag = "section", id, className, children }: Props) {
    // Typed as a div so the ref fits every allowed tag (section, div, footer); setup only needs an HTMLElement.
    const scope = useRef<HTMLDivElement>(null);
    useGSAP(
      (context) => {
        const root = scope.current;
        if (!root || prefersReducedMotion()) return;
        if (immediate) return whenIntroOpen((lead) => context.add(() => setup(root, lead)));
        return inOrder(() => context.add(() => setup(root, 0)));
      },
      { scope },
    );
    return (
      <Tag ref={scope} id={id} className={className}>
        {children}
      </Tag>
    );
  };
}
