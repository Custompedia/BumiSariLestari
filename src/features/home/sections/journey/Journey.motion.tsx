"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";

/**
 * The photos stand still while their cards pass over them; each fades in as its
 * card arrives and out as it leaves. On every card the title rises, the icon
 * draws itself and the words come into focus.
 */
export const JourneyMotion = scoped((root) => {
  root.classList.add("journey-live");
  const photos = gsap.utils.toArray<HTMLImageElement>(".journey-photo", root);
  // A clipped, fixed photo counts as visible only once its card is: too late for lazy loading, so ask for all four ahead of the section.
  ScrollTrigger.create({ trigger: root, start: "top bottom+=150%", once: true, onEnter: () => photos.forEach((img) => (img.loading = "eager")) });
  revealLines(root.querySelector(".journey-title"));
  gsap.utils.toArray<HTMLElement>(".journey-card", root).forEach((card) => {
    revealLines(card.querySelector(".journey-stage-title"));
    gsap
      .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: card, start: "top 92%", end: "bottom 8%", scrub: true } })
      .fromTo(card.querySelector(".journey-photo"), { opacity: 0 }, { opacity: 1, duration: 0.3 })
      .to(card.querySelector(".journey-photo"), { opacity: 0, duration: 0.3 }, 0.7);
    gsap.fromTo(card.querySelector(".journey-label"), BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: card, start: "top 80%", end: "top 45%", scrub: true } });
    const seen = { trigger: card, start: "top 50%" };
    gsap.fromTo(card.querySelectorAll(".journey-icon-line"), { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 1.4, ease: "power2.inOut", stagger: 0.12, scrollTrigger: seen });
  });
  gsap.utils.toArray<HTMLElement>(".journey-soft", root).forEach((el) => {
    gsap.fromTo(el, BLURRED, { ...SHARP, duration: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%" } });
  });
  return () => root.classList.remove("journey-live");
});
