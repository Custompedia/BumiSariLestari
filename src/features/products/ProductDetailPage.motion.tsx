"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines, revealUp } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** The photo stands still beside the text and settles as long as it is in view; the text comes up block by block. */
export const ProductMotion = scoped(
  (root, lead) => {
    const all = (selector: string) => Array.from(root.querySelectorAll(selector));
    gsap.set(all("[data-intro]"), { visibility: "visible" });
    revealLines(root.querySelector(".product-title"), { immediate: true, delay: 0.1 + lead });
    gsap.from(all(".product-fade"), { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.4 + lead });
    gsap.fromTo(root.querySelector(".product-photo"), { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
    all(".product-block").forEach((block) => revealUp([block], block));
  },
  { immediate: true },
);

/** The harvest months draw themselves one after another while the ring turns into place. */
export const CalendarMotion = scoped((root) => {
  revealLines(root.querySelector(".calendar-title"));
  const ring = root.querySelector(".calendar-ring");
  const scrollTrigger = { trigger: ring, start: "top 85%", end: "center 50%", scrub: true };
  gsap.fromTo(ring, { rotation: -50 }, { rotation: 0, ease: "none", scrollTrigger });
  gsap.fromTo(root.querySelectorAll(".calendar-month"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", stagger: 0.6, scrollTrigger });
});
