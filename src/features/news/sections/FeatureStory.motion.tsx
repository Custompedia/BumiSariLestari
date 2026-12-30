"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** The small photo, held low so it shows the upper half where people are, opens over the title by itself once the scene is in view; then its sentence comes up. */
export const FeatureMotion = scoped((root) => {
  const q = gsap.utils.selector(root);
  // the closed window as in globals.css, with all four sides: the browser reports equal sides shortened, which GSAP cannot pair up
  const closed = matchMedia("(min-width: 768px)").matches ? "inset(56% 41% 7% 41%)" : "inset(54% 27% 14% 27%)";
  const open = { duration: 1.7, ease: "power3.inOut" };
  // the title stands for a moment before the photo covers it
  gsap
    .timeline({ delay: 0.9, scrollTrigger: { trigger: root, start: "top 35%", once: true } })
    .fromTo(q(".feature-window"), { clipPath: closed }, { clipPath: "inset(0% 0% 0% 0%)", ...open }, 0)
    .fromTo(q(".feature-photo"), { scale: 1.3, yPercent: 34 }, { scale: 1, yPercent: 0, ...open }, 0)
    .to(q(".feature-head"), { yPercent: -16, opacity: 0, duration: 0.7, ease: "power1.in" }, 0.25)
    .fromTo(q(".feature-shade"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.out" }, 1.2)
    .fromTo(q(".feature-words"), { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 1.5);
});
