"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

const SCRUB = { ease: "none" } as const;
/** How far each card of a row starts below its place, so the row comes in as a stair. */
const STAIR = [0, 90, 180, 270];

/** Photos settle in their frames; on wide screens the cards of a row and the right-hand column travel at their own pace. */
export const StoriesMotion = scoped((root) => {
  revealLines(root.querySelector(".stories-title"));
  root.querySelectorAll(".story-photo").forEach((photo) => {
    gsap.fromTo(photo, { scale: 1.22 }, { scale: 1, ...SCRUB, scrollTrigger: { trigger: photo.parentElement, start: "top bottom", end: "bottom 45%", scrub: true } });
  });
  gsap.matchMedia().add("(min-width: 1024px)", () => {
    gsap.utils.toArray<HTMLElement>(".story-item", root).forEach((item, i, all) => {
      gsap.fromTo(item, { y: STAIR[i % STAIR.length] }, { y: 0, ...SCRUB, scrollTrigger: { trigger: all[i - (i % STAIR.length)], start: "top bottom", end: "top 22%", scrub: true } });
    });
    gsap.utils.toArray<HTMLElement>(".latest-item", root).forEach((item, i) => {
      if (i % 2 === 0) return;
      gsap.fromTo(item, { y: 120 }, { y: -90, ...SCRUB, scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
});
