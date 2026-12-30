"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** As soon as the photo is in view it grows by itself from a small window to the whole screen, then the lines appear over it. */
export const CrewMotion = scoped((root) => {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  root.querySelectorAll(".crew-line").forEach((el) => gsap.fromTo(el, BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 66%", scrub: true } }));

  const closed = matchMedia("(min-width: 768px)").matches ? "inset(12% 32% 34% 31%)" : "inset(12% 16% 42% 15%)";
  const open = { duration: 1.6, ease: "power3.inOut" };
  gsap
    .timeline({ scrollTrigger: { trigger: one(".crew-stage"), start: "top 50%", once: true } })
    .fromTo(one(".crew-window"), { clipPath: closed }, { clipPath: "inset(0% 0% 0% 0%)", ...open }, 0.15)
    .fromTo(one(".crew-photo"), { scale: 1.35 }, { scale: 1, ...open }, 0.15)
    .fromTo(one(".crew-scrim"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.out" }, 1.4)
    .fromTo(root.querySelectorAll(".crew-caption"), { ...BLURRED, y: 40 }, { ...SHARP, y: 0, duration: 0.9, ease: "power2.out", stagger: 0.28 }, 1.5);
});
