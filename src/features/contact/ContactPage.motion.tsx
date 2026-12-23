"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** First screen: the title rises, the line is drawn, then the objects land on the deck one by one. */
export const DeskMotion = scoped(
  (root, lead) => {
    const q = gsap.utils.selector(root);
    gsap.set(root.querySelectorAll("[data-intro]"), { visibility: "visible" });
    revealLines(root.querySelector(".desk-title"), { immediate: true, delay: 0.05 + lead });
    gsap.from(q(".desk-rule"), { scaleX: 0, duration: 1.3, ease: "power3.inOut", delay: 0.2 + lead });
    gsap.from(q(".desk-form, .desk-contact"), { opacity: 0, y: 28, duration: 1, ease: "power3.out", stagger: 0.07, delay: 0.5 + lead });
    gsap.from(q(".iso-grid"), { opacity: 0, duration: 1.6, delay: 0.3 + lead });
    q(".iso-enter").forEach((part, i) => {
      gsap.from(part, { opacity: 0, y: i ? -110 : 90, duration: 1.1, ease: "power3.out", delay: 0.35 + i * 0.13 + lead, clearProps: "transform,opacity" });
    });
  },
  { immediate: true },
);

/** The packing house slides behind its frame and the title rises. */
export const PlaceMotion = scoped((root) => {
  revealLines(root.querySelector(".place-title"));
  gsap.fromTo(root.querySelector(".place-photo"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.querySelector(".place-frame"), start: "top bottom", end: "bottom top", scrub: true } });
});
