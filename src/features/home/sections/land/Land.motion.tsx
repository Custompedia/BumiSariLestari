"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** Title lines rise, the rest fades in, the photo settles from a slight zoom and drifts on scroll. */
export const LandMotion = scoped(
  (root, lead) => {
    gsap.set("[data-intro]", { visibility: "visible" });
    revealLines(root.querySelector(".land-title"), { immediate: true, delay: 0.15 + lead });
    gsap.from(".land-fade", { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.55 + lead });
    gsap.fromTo(".land-media", { scale: 1.08 }, { scale: 1, duration: 2.2, ease: "power2.out" });
    gsap.to(".land-media", { yPercent: 12, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true } });
  },
  { immediate: true },
);
