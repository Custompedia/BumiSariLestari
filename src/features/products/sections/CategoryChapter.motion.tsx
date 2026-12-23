"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

const SCRUB = { ease: "none" } as const;

/** The photos climb over the name of the category; cut-outs sway a little as they pass. */
export const ChapterMotion = scoped((root) => {
  const title = root.querySelector(".chapter-title");
  gsap.fromTo(title, { yPercent: 0 }, { yPercent: 58, ...SCRUB, scrollTrigger: { trigger: title, start: "top 45%", end: "bottom top", scrub: true } });

  root.querySelectorAll(".chapter-photo").forEach((photo, i) => {
    const way = i ? -7 : 7; // the photos beside the main one move against it
    gsap.fromTo(photo, { yPercent: -way }, { yPercent: way, ...SCRUB, scrollTrigger: { trigger: photo.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  root.querySelectorAll(".product-tile-photo").forEach((el, i) => {
    const lean = i % 2 ? -7 : 7;
    gsap.fromTo(el, { yPercent: 9, rotation: lean }, { yPercent: -7, rotation: -lean * 0.6, ...SCRUB, scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // on wide screens the middle columns run ahead of the outer ones
  gsap.matchMedia().add("(min-width: 1024px)", () => {
    const tiles = gsap.utils.toArray<HTMLElement>(".chapter-tile", root);
    tiles.forEach((tile, i) => {
      if (i % 2 === 0) return;
      gsap.fromTo(tile, { y: 70 }, { y: -30, ...SCRUB, scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
});
