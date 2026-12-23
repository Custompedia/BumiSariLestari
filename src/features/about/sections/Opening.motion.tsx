"use client";

import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

/** The lines rise one after another; on scroll they slide apart while the photo stays behind. */
export const OpeningMotion = scoped(
  (root, lead) => {
    const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
    const media = root.querySelector(".opening-media");
    gsap.set(all("[data-intro]"), { visibility: "visible" });
    gsap.fromTo(media, { scale: 1.1 }, { scale: 1, duration: 2.2, ease: "power2.out" });
    gsap.from(all(".opening-words"), { yPercent: 112, duration: 1.2, ease: "power4.out", stagger: 0.1, delay: 0.1 + lead });
    gsap.from(all(".opening-fade"), { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.5 + lead });

    const scrollTrigger = { trigger: root, start: "top top", end: "bottom top", scrub: true };
    gsap.to(media, { yPercent: 22, ease: "none", scrollTrigger });
    const far = window.innerWidth < 768 ? 4 : 11;
    all(".opening-line").forEach((line, i) => gsap.to(line, { xPercent: i % 2 ? far : -far, ease: "none", scrollTrigger }));
  },
  { immediate: true },
);
