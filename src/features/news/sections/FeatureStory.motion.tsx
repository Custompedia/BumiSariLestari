"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** The small photo, held low so it shows the upper half where people are, opens over the title until it fills the screen; then its sentence comes up and the scene rests. */
export const FeatureMotion = scoped((root) => {
  const q = gsap.utils.selector(root);
  // the closed window as in globals.css, with all four sides: the browser reports equal sides shortened, which GSAP cannot pair up
  const closed = () => (matchMedia("(min-width: 768px)").matches ? "inset(56% 41% 7% 41%)" : "inset(54% 27% 14% 27%)");
  gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } })
    .fromTo(q(".feature-window"), { clipPath: closed }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power1.inOut" }, 0)
    .fromTo(q(".feature-photo"), { scale: 1.3, yPercent: 34 }, { scale: 1, yPercent: 0, duration: 0.6, ease: "power1.inOut" }, 0)
    .to(q(".feature-head"), { yPercent: -16, duration: 0.4 }, 0)
    .to(q(".feature-head"), { opacity: 0, duration: 0.14 }, 0.16)
    .fromTo(q(".feature-shade"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.42)
    .fromTo(q(".feature-words"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: "power1.out" }, 0.55)
    .to({}, { duration: 0.15 });
});
