"use client";

import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/** The title rises, then the cover grows from a card to the full width of the window as the page scrolls. */
export const ArticleHeadMotion = scoped(
  (root, lead) => {
    const all = (selector: string) => root.querySelectorAll(selector);
    gsap.set(all("[data-intro]"), { visibility: "visible" });
    revealLines(root.querySelector(".article-title"), { immediate: true, delay: 0.1 + lead });
    gsap.from(all(".article-fade"), { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.09, delay: 0.35 + lead });

    const cover = root.querySelector(".article-cover");
    const radius = window.innerWidth < 768 ? 24 : 40;
    gsap.fromTo(cover, { scale: 0.86, borderRadius: radius }, { scale: 1, borderRadius: 0, ease: "none", scrollTrigger: { trigger: cover, start: "clamp(top bottom)", end: "top 12%", scrub: true } });
    gsap.fromTo(root.querySelector(".article-photo"), { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: cover, start: "clamp(top bottom)", end: "bottom top", scrub: true } });
  },
  { immediate: true },
);
