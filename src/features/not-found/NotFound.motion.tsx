"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** The melon rolls in between the two fours, then the words follow. */
export const NotFoundMotion = scoped(
  (root, lead) => {
    const all = (selector: string) => root.querySelectorAll(selector);
    gsap.set(all("[data-intro]"), { visibility: "visible" });
    gsap.from(all(".lost-four"), { yPercent: 40, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: lead });
    gsap.from(all(".lost-melon"), { x: () => -window.innerWidth * 0.8, rotation: -540, duration: 1.7, ease: "power3.out", delay: 0.15 + lead });
    gsap.from(all(".lost-fade"), { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", stagger: 0.05, delay: 0.7 + lead });
  },
  { immediate: true },
);
