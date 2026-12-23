import { gsap } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";

/** Head of a chapter (ChapterHead.tsx): the two words come in from the sides while the line between them runs out. */
export function animateChapterHead(root: HTMLElement) {
  const words = root.querySelector(".chapter-words");
  const tl = gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger: words, start: "top 100%", end: "center 55%", scrub: true } });
  tl.fromTo(root.querySelector(".chapter-from"), { x: () => -window.innerWidth * 0.22, opacity: 0 }, { x: 0, opacity: 1 }, 0);
  tl.fromTo(root.querySelector(".chapter-to"), { x: () => window.innerWidth * 0.22, opacity: 0 }, { x: 0, opacity: 1 }, 0);
  tl.fromTo(root.querySelector(".chapter-line"), { scaleX: 0 }, { scaleX: 1 }, 0);
  revealLines(root.querySelector(".chapter-title"));
}

/**
 * End of a chapter: it falls behind and gets dark while the next one slides
 * over it. `.chapter-inner` holds everything, `.chapter-shade` lies on top. Not
 * on touch screens, where the browser scrolls ahead of the script.
 */
export function leaveChapter(root: HTMLElement) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const scrollTrigger = () => ({ trigger: root, start: "bottom bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true });
  gsap.fromTo(root.querySelector(".chapter-inner"), { y: 0 }, { y: () => window.innerHeight * 0.4, ease: "power1.out", scrollTrigger: scrollTrigger() });
  gsap.fromTo(root.querySelector(".chapter-shade"), { opacity: 0 }, { opacity: 0.6, ease: "none", scrollTrigger: scrollTrigger() });
}

/** Photos marked data-drift pass at their own pace: the number is how many screens they gain on the page. */
export function driftPhotos(root: HTMLElement) {
  const pace = window.innerWidth < 768 ? 0.4 : 1;
  root.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => {
    const way = () => Number(el.dataset.drift) * window.innerHeight * pace;
    gsap.fromTo(el, { y: way }, { y: () => -way(), ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
  });
}
