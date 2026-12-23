"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";

const mix = gsap.utils.interpolate;

/**
 * The oval is a box larger than the screen with round corners, scaled down;
 * the photo inside is scaled up by as much, so it stands still while the oval
 * opens over it. (A round clip-path of this size is too heavy to animate.)
 * Sizes: globals.css, ".crew-".
 */
export const CrewMotion = scoped((root) => {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  root.querySelectorAll(".crew-line").forEach((el) => gsap.fromTo(el, BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 66%", scrub: true } }));

  const oval = one(".crew-oval");
  const photo = one(".crew-photo");
  const tall = window.innerHeight > window.innerWidth;
  const open = { p: 0 };
  const draw = () => {
    const x = mix(tall ? 0.42 : 0.17, 1, open.p);
    const y = mix(tall ? 0.3 : 0.44, 1, open.p);
    const zoom = mix(1.22, 1, open.p);
    gsap.set(oval, { scaleX: x, scaleY: y });
    gsap.set(photo, { scaleX: zoom / x, scaleY: zoom / y });
  };
  draw();
  const scene = one(".crew-scene");
  gsap.to(open, { p: 1, ease: "sine.inOut", onUpdate: draw, scrollTrigger: { trigger: scene, start: "top 45%", end: () => `top+=${window.innerHeight * 1.1} top`, scrub: true, invalidateOnRefresh: true } });

  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scene, start: () => `top+=${window.innerHeight * 0.85} top`, end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
  tl.fromTo(one(".crew-scrim"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
  root.querySelectorAll(".crew-caption").forEach((el, i) => tl.fromTo(el, { ...BLURRED, y: 40 }, { ...SHARP, y: 0, duration: 0.24 }, 0.14 + i * 0.2));
  tl.to({}, { duration: 0.12 });
});
