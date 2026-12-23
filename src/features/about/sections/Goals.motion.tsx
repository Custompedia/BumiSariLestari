"use client";

import { gsap, SplitText } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";
import { driftPhotos } from "../lib/chapter";

/** The sentence lights up word by word with the scroll. */
export const GoalsMotion = scoped((root) => {
  driftPhotos(root);
  const text = root.querySelector(".goals-text");
  SplitText.create(text, {
    type: "words",
    autoSplit: true,
    onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: text, start: "top 82%", end: "bottom 55%", scrub: true } }),
  });
});
