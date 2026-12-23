"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** Title lines rise, the rest fades in after them. Elements carry data-intro, so nothing flashes before this runs. */
export const PageIntroMotion = scoped(
  (root, lead) => {
    gsap.set(root.querySelectorAll("[data-intro]"), { visibility: "visible" });
    revealLines(root.querySelector(".intro-title"), { immediate: true, delay: 0.1 + lead });
    gsap.from(root.querySelectorAll(".intro-fade"), { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.09, delay: 0.4 + lead });
  },
  { immediate: true },
);
