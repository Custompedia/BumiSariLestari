"use client";

import { BLURRED } from "@/shared/motion/blur";
import { gsap, SplitText } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/**
 * The photo settles while it comes up, the closing line comes into focus word
 * by word, the panel rises, its lines run out and the drawings draw themselves
 * while sliding along them, and the name comes up letter by letter.
 */
export const FooterMotion = scoped((root) => {
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;

  gsap.fromTo(one(".foot-photo"), { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: one(".foot-scene"), start: "top bottom", end: "top top", scrub: true } });

  SplitText.create(one(".foot-title"), {
    type: "words",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.words, { ...BLURRED, y: 50, duration: 1.1, ease: "power3.out", stagger: 0.12, clearProps: "filter", scrollTrigger: { trigger: self.elements[0], start: "top 82%" } }),
  });
  gsap.from(all(".foot-invite > *"), { opacity: 0, y: 28, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.35, scrollTrigger: { trigger: one(".foot-title"), start: "top 82%" } });

  gsap.from(one(".foot-panel"), { y: 140, scale: 0.94, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: one(".foot-panel"), start: "top bottom", end: "top 45%", scrub: true } });

  for (const shelf of all(".foot-shelf")) {
    const drawing = shelf.querySelector(".foot-drawing")!;
    const strokes = drawing.querySelectorAll("[pathLength]");
    gsap
      .timeline({ scrollTrigger: { trigger: shelf, start: "bottom 98%" } })
      .from(shelf.querySelector(".foot-line"), { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0)
      .fromTo(strokes, { strokeDasharray: "1 1.1", strokeDashoffset: 1.05, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 1.3, ease: "power2.inOut", stagger: { amount: 0.7 }, clearProps: "strokeDasharray,strokeDashoffset,fillOpacity" }, 0.2)
      .from(drawing.querySelectorAll("text"), { opacity: 0, duration: 0.6 }, 1.4);
    gsap.fromTo(drawing, { x: () => -window.innerWidth * 0.06 }, { x: 0, ease: "none", scrollTrigger: { trigger: shelf, start: "top bottom", end: "max", scrub: true, invalidateOnRefresh: true } });
  }

  SplitText.create(one(".foot-name"), {
    type: "chars",
    mask: "chars",
    autoSplit: true,
    onSplit: (self) => gsap.from(self.chars, { yPercent: 105, duration: 1.1, ease: "power4.out", stagger: 0.035, scrollTrigger: { trigger: self.elements[0], start: "top 96%" } }),
  });
});
