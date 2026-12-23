"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";
import { animateChapterHead, driftPhotos, leaveChapter } from "../lib/chapter";

export const FarmersMotion = scoped((root) => {
  animateChapterHead(root);
  driftPhotos(root);
  root.querySelectorAll(".farmers-photo, .farmers-mural").forEach((photo) => {
    gsap.fromTo(photo, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: photo.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
  root.querySelectorAll(".farmers-soft").forEach((el) => gsap.fromTo(el, BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 70%", scrub: true } }));
  leaveChapter(root);
});
