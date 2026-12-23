"use client";

import { BLURRED, blurSwap, SHARP } from "@/shared/motion/blur";
import { gsap, SplitText } from "@/shared/motion/gsap";
import { release } from "@/shared/motion/release";
import { scoped } from "@/shared/motion/scoped";
import { activeAt, CHAPTERS_TRIGGER, LEAD_IN, RISE, sceneLength } from "./chapters";

/** Where each card lands: sideways in card widths, down in card heights, and its tilt. */
const LANDING = [
  { x: 0, y: -0.02, rotation: 0 },
  { x: -0.78, y: 0.02, rotation: -4 },
  { x: 0.78, y: 0, rotation: 3.5 },
  { x: 0, y: 0.04, rotation: -1.5 },
];

/** Headline, words and floating produce. */
function intro(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>(".who-intro")!;
  const lines = gsap.utils.toArray<HTMLElement>(".who-line", root);
  const wide = window.innerWidth >= 768;

  gsap.from(".who-line-in", { yPercent: 115, rotation: 3, transformOrigin: "0% 100%", duration: 1.3, ease: "power4.out", stagger: 0.12, scrollTrigger: { trigger: lines[0], start: "top 88%" } });
  // the lines slide against each other while the headline passes
  if (wide) {
    lines.forEach((line, i) => {
      const x = i % 2 ? -3 : 3;
      gsap.fromTo(line, { xPercent: -x }, { xPercent: x, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }
  gsap.utils.toArray<HTMLElement>(".who-fade", el).forEach((node) => {
    gsap.from(node, { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: node, start: "top 90%" } });
  });
  // the paragraph is read out word by word
  SplitText.create(root.querySelector(".who-body"), {
    type: "words",
    onSplit: (self) =>
      gsap.from(self.words, { opacity: 0.18, stagger: 0.1, ease: "none", scrollTrigger: { trigger: self.elements[0], start: "top 88%", end: "bottom 58%", scrub: true } }),
  });

  const floats = gsap.utils.toArray<HTMLElement>(".who-float", el).map((node) => ({
    node,
    inner: node.firstElementChild as HTMLElement,
    drift: Number(node.dataset.drift),
    sway: Number(node.dataset.sway),
  }));
  floats.forEach(({ node, inner, drift }) => {
    const travel = () => window.innerHeight * drift * (wide ? 1 : 0.5);
    gsap.fromTo(node, { y: travel }, { y: () => -travel(), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
    gsap.from(inner, { scale: 0.6, opacity: 0, duration: 1.2, ease: "back.out(1.4)", scrollTrigger: { trigger: node, start: "top 95%" } });
  });
  gsap.utils.toArray<HTMLElement>(".who-cutout", el).forEach((node, i) => {
    gsap.to(node, {
      y: i % 2 ? 12 : -12,
      rotation: i % 2 ? "+=7" : "-=7",
      duration: 3.2 + i * 0.4,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
    });
  });

  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const movers = floats.map(({ inner, sway }) => ({
    sway,
    x: gsap.quickTo(inner, "x", { duration: 1.1, ease: "power3.out" }),
    y: gsap.quickTo(inner, "y", { duration: 1.1, ease: "power3.out" }),
  }));
  const onMove = (e: PointerEvent) => {
    const dx = e.clientX / window.innerWidth - 0.5;
    const dy = e.clientY / window.innerHeight - 0.5;
    movers.forEach((m) => {
      m.x(-dx * m.sway * 2);
      m.y(-dy * m.sway * 2);
    });
  };
  el.addEventListener("pointermove", onMove, { passive: true });
  return () => el.removeEventListener("pointermove", onMove);
}

/** Scattered produce gathers into the ring while the green stage scrolls in. */
function ring(root: HTMLElement) {
  const head = root.querySelector<HTMLElement>(".who-head");
  gsap.from(".who-ring-item", {
    x: () => gsap.utils.random(-0.35, 0.35) * window.innerWidth,
    y: () => gsap.utils.random(0.25, 0.9) * window.innerHeight,
    rotation: () => gsap.utils.random(-220, 220),
    scale: 0.5,
    ease: "power2.out",
    stagger: { each: 0.02, from: "random" },
    scrollTrigger: { trigger: head, start: "top 85%", end: "top top", scrub: true },
  });
}

/** Desktop: the stage sticks while the cards stack up one by one. */
function cards(root: HTMLElement) {
  root.classList.add("who-live"); // lays the stage out as a scene, see globals.css
  const items = gsap.utils.toArray<HTMLElement>(".who-card", root);
  const chapters = gsap.utils.toArray<HTMLElement>(".who-chapter", root);
  const length = sceneLength(items.length);
  let active = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      id: CHAPTERS_TRIGGER,
      trigger: root.querySelector(".who-scene"),
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const now = activeAt(self.progress, items.length);
        if (now === active) return;
        active = now;
        chapters.forEach((c, i) => (i === now ? c.setAttribute("aria-current", "step") : c.removeAttribute("aria-current")));
      },
    },
  });
  tl.to(".who-ring", { rotation: 14, duration: length }, 0);
  // the title makes room for the cards; the section name moves on to the corner
  blurSwap(tl, root.querySelector(".who-stage-title"), root.querySelector(".who-label"), LEAD_IN, 0.5);
  items.forEach((card, i) => {
    const land = LANDING[i % LANDING.length];
    tl.fromTo(
      card,
      { x: () => land.x * card.offsetWidth * 0.6, y: () => window.innerHeight, rotation: land.rotation * -2.5 },
      { x: () => land.x * card.offsetWidth, y: () => land.y * card.offsetHeight, rotation: land.rotation, duration: RISE, ease: "power2.out" },
      LEAD_IN + i,
    );
  });
  tl.set({}, {}, length);
  release(root.querySelector(".who-stage"), root.querySelector(".who-scene")!);

  return () => {
    root.classList.remove("who-live");
    chapters.forEach((c) => c.removeAttribute("aria-current"));
  };
}

export const WhoWeAreMotion = scoped((root) => {
  const stop = intro(root);
  ring(root);
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px) and (min-height: 600px)", () => cards(root));
  mm.add("(max-width: 1023.98px)", () => {
    gsap.fromTo(".who-label", BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: ".who-deck", start: "top 60%", end: "top 25%", scrub: true } });
  });
  return () => {
    stop?.();
    mm.revert();
  };
});
