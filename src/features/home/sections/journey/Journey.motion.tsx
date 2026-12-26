"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { revealLines, revealUp } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** The title rises, the words beside it come into focus and the four photos follow one after the other. */
export const JourneyMotion = scoped((root) => {
  revealLines(root.querySelector(".journey-title"));
  const soft = root.querySelector(".journey-soft");
  gsap.fromTo(soft, BLURRED, { ...SHARP, duration: 1, ease: "power2.out", scrollTrigger: { trigger: soft, start: "top 85%" } });
  revealUp(gsap.utils.toArray<HTMLElement>(".stage-panel", root), root.querySelector(".stage-panels"));
});
