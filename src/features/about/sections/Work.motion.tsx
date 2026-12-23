"use client";

import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap } from "@/shared/motion/gsap";
import { scoped } from "@/shared/motion/scoped";
import { animateChapterHead, leaveChapter } from "../lib/chapter";

/** Wide screens: photos land on the pile as their stage arrives at the line, then the sheets pass sideways. */
function wide(root: HTMLElement) {
  const shots = gsap.utils.toArray<HTMLElement>(".stage-shot", root);
  const stages = gsap.utils.toArray<HTMLElement>(".stage", root);
  stages.forEach((stage, i) => {
    const text = stage.querySelector(".stage-text");
    const tilt = Number(shots[i].querySelector<HTMLElement>("[data-tilt]")!.dataset.tilt);
    if (i) {
      gsap.fromTo(text, BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: stage, start: "top 60%", end: "top 15%", scrub: true } });
      gsap.fromTo(shots[i], { y: () => window.innerHeight * 1.05, rotation: tilt * 5 }, { y: 0, rotation: tilt, ease: "sine.out", scrollTrigger: { trigger: stage, start: "top 90%", end: "top 5%", scrub: true, invalidateOnRefresh: true } });
    } else gsap.set(shots[i], { rotation: tilt });
    if (i < stages.length - 1) gsap.fromTo(text, SHARP, { ...BLURRED, ease: "none", immediateRender: false, scrollTrigger: { trigger: stages[i + 1], start: "top 78%", end: "top 42%", scrub: true } });
  });

  const track = root.querySelector<HTMLElement>(".sheets-track")!;
  const scrollTrigger = { trigger: root.querySelector(".sheets-scene"), start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
  gsap.fromTo(track, { x: 0 }, { x: () => window.innerWidth - track.scrollWidth, ease: "none", scrollTrigger });
  gsap.utils.toArray<HTMLElement>(".sheet", root).forEach((sheet, i) => gsap.fromTo(sheet, { y: i % 2 ? 70 : -50, rotation: i % 2 ? 7 : -6 }, { y: i % 2 ? -40 : 40, rotation: i % 2 ? -3 : 3, ease: "none", scrollTrigger }));
}

export const WorkMotion = scoped((root) => {
  animateChapterHead(root);
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px)", () => wide(root));
  mm.add("(max-width: 1023.98px)", () => {
    gsap.utils.toArray<HTMLElement>(".stage-own, .sheet", root).forEach((el, i) => gsap.from(el, { y: 90, rotation: i % 2 ? 9 : -9, ease: "none", scrollTrigger: { trigger: el, start: "top 105%", end: "top 60%", scrub: true } }));
  });
  leaveChapter(root);
});
