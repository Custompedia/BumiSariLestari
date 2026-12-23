"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** First screen: the title rises and the cover opens upwards; with the scroll the cover photo sinks behind its words. */
export const NewsPageMotion = scoped(
  (root, lead) => {
    const q = gsap.utils.selector(root);
    gsap.set(root.querySelectorAll("[data-intro]"), { visibility: "visible" });
    revealLines(root.querySelector(".news-title"), { immediate: true, delay: 0.05 + lead });
    gsap.from(q(".news-soft"), { opacity: 0, y: 20, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.35 + lead });
    gsap.from(q(".news-cover"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut", delay: 0.1 + lead, clearProps: "clipPath" });
    gsap.from(q(".news-cover-words"), { opacity: 0, y: 40, duration: 1, ease: "power3.out", delay: 0.95 + lead });

    const scrollTrigger = { trigger: q(".news-cover")[0], start: "clamp(top bottom)", end: "bottom top", scrub: true };
    gsap.fromTo(q(".news-cover-photo"), { yPercent: -3 }, { yPercent: 6, ease: "none", scrollTrigger });
  },
  { immediate: true },
);
