"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** The photo fills the screen from the start and settles a little as it comes in; once it holds still the lines appear over it. */
export const CrewMotion = scoped((root) => {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  root.querySelectorAll(".crew-line").forEach((el) => gsap.fromTo(el, BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 66%", scrub: true } }));

  const scene = one(".crew-scene");
  gsap.fromTo(one(".crew-photo"), { scale: 1.1 }, { scale: 1, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "top top", scrub: true } });

  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: true } });
  tl.fromTo(one(".crew-scrim"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
  root.querySelectorAll(".crew-caption").forEach((el, i) => tl.fromTo(el, { ...BLURRED, y: 40 }, { ...SHARP, y: 0, duration: 0.24 }, 0.14 + i * 0.2));
  tl.to({}, { duration: 0.12 });
});
