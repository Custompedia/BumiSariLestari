"use client";

import { drift } from "@/shared/motion/drift";
import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import { release } from "@/shared/motion/release";
import { revealLines } from "@/shared/motion/reveal";
import { WIPE_EASE } from "@/shared/motion/scene";
import { scoped } from "@/shared/motion/scoped";
import { SCENE } from "./scene";

const CLOSED = "inset(100% 0% 0% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

/** The sticky scene: each photo rises over the last one while the copy keeps its place. */
function scene(root: HTMLElement) {
  root.classList.add("harvest-live"); // lays the panels on top of each other, see globals.css
  const el = root.querySelector<HTMLElement>(".harvest-scene")!;
  const intro = root.querySelector<HTMLElement>(".harvest-intro")!;
  const panels = gsap.utils.toArray<HTMLElement>(".harvest-panel", el);
  const covers = gsap.utils.toArray<HTMLElement>(".harvest-cover", el);
  const part = (i: number, name: string) => panels[i].querySelector(name);
  const n = panels.length;
  const { wipe } = SCENE;
  const length = SCENE.screens(n);

  // the scene slides over the opening line
  const enter = { trigger: el, start: "top bottom", end: "top top", scrub: true };
  gsap.to(".harvest-intro-in", { yPercent: -14, opacity: 0.15, ease: "none", scrollTrigger: enter });
  gsap.fromTo(el, { "--progress": 0 }, { "--progress": 1 / n, ease: "none", scrollTrigger: { ...enter, start: "top 50%" } });

  const tl = gsap.timeline({
    defaults: { ease: WIPE_EASE, duration: wipe },
    scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
  });
  for (let i = 1; i < n; i++) {
    const at = SCENE.wipeStart(i);
    tl.fromTo(panels[i], { clipPath: CLOSED }, { clipPath: OPEN }, at)
      .fromTo(covers[i], { clipPath: CLOSED }, { clipPath: OPEN }, at)
      .fromTo(part(i, ".harvest-photo"), { yPercent: 16 }, { yPercent: 0 }, at)
      .fromTo(part(i, ".harvest-name"), { xPercent: 7 }, { xPercent: 0 }, at)
      .to(part(i - 1, ".harvest-photo"), { yPercent: -10 }, at)
      .to(part(i - 1, ".harvest-name"), { xPercent: -7 }, at)
      .to(part(i - 1, ".harvest-shade"), { opacity: 0.5 }, at)
      .fromTo(el, { "--progress": i / n }, { "--progress": (i + 1) / n, immediateRender: false }, at);
  }
  tl.set({}, {}, length);
  panels.forEach((panel, i) => drift(panel.querySelector(".harvest-img"), el, i ? SCENE.wipeStart(i) : -1, i < n - 1 ? SCENE.wipeStart(i + 1) + wipe : length + 1));

  release(el.querySelector(".harvest-stage"), el);

  // Stacked panels all count as "in view", so the browser would not scroll to a link focused inside a closed one.
  const onFocus = (e: FocusEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches(":focus-visible")) return;
    const st = tl.scrollTrigger as ScrollTrigger;
    if (intro.contains(target)) return window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY);
    const i = panels.findIndex((p) => p.contains(target));
    if (i >= 0) window.scrollTo(0, st.start + (st.end - st.start) * (SCENE.openAt(i) / length));
  };
  root.addEventListener("focusin", onFocus);

  return () => {
    root.removeEventListener("focusin", onFocus);
    root.classList.remove("harvest-live");
  };
}

export const HarvestMotion = scoped((root) => {
  revealLines(root.querySelector(".harvest-title"));
  const mm = gsap.matchMedia();
  mm.add("(min-height: 560px)", () => scene(root));
  return () => mm.revert();
});
