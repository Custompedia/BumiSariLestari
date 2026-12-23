"use client";

import { BLURRED, blurSwap, SHARP } from "@/shared/motion/blur";
import { countUp } from "@/shared/motion/count-up";
import { drift } from "@/shared/motion/drift";
import { gsap, SplitText } from "@/shared/motion/gsap";
import { release } from "@/shared/motion/release";
import { revealLines } from "@/shared/motion/reveal";
import { WIPE_EASE } from "@/shared/motion/scene";
import { scoped } from "@/shared/motion/scoped";
import { FIRST_REST, LABEL_MOVE, openingScreens, WIPE } from "./scene";

const CLOSED = "inset(100% 0% 0% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

/** The stage sticks: the second photo rises over the first, the title does not move, the section name moves to the corner. */
function opening(root: HTMLElement) {
  root.classList.add("quality-live"); // see globals.css
  const el = root.querySelector<HTMLElement>(".quality-opening")!;
  const [first, second] = gsap.utils.toArray<HTMLElement>(".quality-shot", el);
  const tl = gsap
    .timeline({ defaults: { ease: WIPE_EASE, duration: WIPE }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } })
    .fromTo(second, { clipPath: CLOSED }, { clipPath: OPEN }, FIRST_REST)
    .fromTo(second.querySelector(".quality-photo"), { yPercent: 16 }, { yPercent: 0 }, FIRST_REST)
    .to(first.querySelector(".quality-photo"), { yPercent: -10 }, FIRST_REST)
    .set({}, {}, openingScreens);
  blurSwap(tl, el.querySelector(".quality-label"), el.querySelector(".quality-label-corner"), FIRST_REST, LABEL_MOVE);
  drift(first.querySelector(".quality-img"), el, -1, FIRST_REST + WIPE);
  release(el.querySelector(".quality-stage"), el);
  drift(second.querySelector(".quality-img"), el, FIRST_REST, openingScreens + 1);
  return () => root.classList.remove("quality-live");
}

export const QualityProofMotion = scoped((root) => {
  // first: the scene makes the section taller, and everything below measures its position when created
  const mm = gsap.matchMedia();
  mm.add("(min-height: 480px)", () => opening(root));

  const title = root.querySelector(".quality-title");
  SplitText.create(title, {
    type: "lines,chars",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: true,
    onSplit: (self) => gsap.from(self.chars, { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.035, scrollTrigger: { trigger: title, start: "top 80%" } }),
  });
  // the paragraph lights up word by word as it is read
  const statement = root.querySelector(".quality-statement");
  SplitText.create(statement, {
    type: "words",
    onSplit: (self) =>
      gsap.fromTo(self.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 55%", scrub: true } }),
  });
  root.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);

  gsap.utils.toArray<HTMLElement>(".quality-panel", root).forEach((panel, i, all) => {
    revealLines(panel.querySelector(".quality-panel-title"));
    const arrive = { trigger: panel, start: "top bottom", end: "top top", scrub: true };
    gsap.fromTo(panel.querySelector(".quality-panel-photo img"), { scale: 1.24 }, { scale: 1, ease: "none", scrollTrigger: { ...arrive, end: () => `+=${window.innerHeight * 2}`, invalidateOnRefresh: true } });
    // the section name comes into focus on this panel's side of the screen
    gsap.fromTo(panel.querySelector(".quality-panel-label"), BLURRED, { ...SHARP, ease: "none", scrollTrigger: { trigger: panel, start: "top 75%", end: "top 30%", scrub: true } });
    // the panel underneath darkens while this one covers it
    if (i > 0) gsap.to(all[i - 1].querySelector(".quality-dim"), { opacity: 0.75, ease: "none", scrollTrigger: { ...arrive } });
  });

  return () => mm.revert();
});
