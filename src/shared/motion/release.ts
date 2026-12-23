import { gsap } from "./gsap";

/**
 * The end of a sticky scene. Let go by itself, a stage jumps from standing still
 * to the full speed of the page. Here it gets going slowly while the next
 * section rises over it: the ease starts out exactly as fast as the page, which
 * cancels the scroll, and then falls behind. What follows must be positioned
 * and have its own background. Not on touch screens: there the browser scrolls
 * ahead of the script, and the stage would tremble.
 */
export function release(stage: Element | null, scene: Element) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  gsap.fromTo(stage, { y: 0 }, { y: () => window.innerHeight * 0.5, ease: "power1.out", scrollTrigger: { trigger: scene, start: "bottom bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
}
