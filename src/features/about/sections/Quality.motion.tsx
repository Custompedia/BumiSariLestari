"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";
import { animateChapterHead, leaveChapter } from "../lib/chapter";

/** The cold room settles behind the title. The pile of documents is plain CSS (sticky). */
export const QualityMotion = scoped((root) => {
  animateChapterHead(root);
  gsap.fromTo(root.querySelector(".quality-photo"), { scale: 1.22, yPercent: -6 }, { scale: 1.04, yPercent: 8, ease: "none", scrollTrigger: { trigger: root.querySelector(".quality-cold"), start: "top bottom", end: "bottom top", scrub: true } });
  leaveChapter(root);
});
