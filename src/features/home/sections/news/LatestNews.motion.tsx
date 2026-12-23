"use client";

import { BLURRED, SHARP, blurSwap } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { release } from "@/shared/motion/release";
import { scoped } from "@/shared/motion/scoped";

/**
 * The photo opens from a rounded window to the full screen while it scrolls in,
 * with the section name in the middle. Once it fills the screen the name moves
 * to the corner and the article comes into focus.
 */
export const LatestNewsMotion = scoped((root) => {
  const center = root.querySelector<HTMLElement>(".news-label-center")!;
  const photos = root.querySelector(".news-photos");
  center.classList.replace("hidden", "flex");
  gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top bottom", end: "top top", scrub: true } })
    // scaled, not cut with clip-path: that makes the graphics card mask the whole screen at every step
    .fromTo(root.querySelector(".news-stage"), { scale: 0.9, borderRadius: 32, transformOrigin: "50% 0%" }, { scale: 1, borderRadius: 0, duration: 1 }, 0)
    .fromTo(photos, { scale: 1.25, yPercent: -10 }, { scale: 1, yPercent: 0, duration: 1 }, 0);
  const swap = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top 32%", end: "top 2%", scrub: true } });
  blurSwap(swap, center, root.querySelector(".news-label-corner"), 0, 0.5);
  swap.fromTo(root.querySelector(".news-front"), { ...BLURRED, y: 40 }, { ...SHARP, y: 0, duration: 0.5 }, 0.35);
  release(root.querySelector(".news-stage"), root);
  return () => center.classList.replace("flex", "hidden");
});
