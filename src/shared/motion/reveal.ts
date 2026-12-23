import { gsap, SplitText } from "./gsap";

/** Heading lines rise out of a mask, on scroll (or right away for the first screen). */
export function revealLines(el: Element | null, { immediate = false, delay = 0 } = {}) {
  if (!el) return;
  SplitText.create(el, {
    type: "lines",
    mask: "lines",
    linesClass: "split-line", // mask wrappers get "split-line-mask" (see globals.css)
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.15,
        ease: "power4.out",
        stagger: 0.09,
        delay,
        ...(immediate ? {} : { scrollTrigger: { trigger: el, start: "top 85%" } }),
      }),
  });
}

/** Elements fade up together when `trigger` scrolls into view. */
export function revealUp(targets: Element[], trigger: Element | null) {
  if (!targets.length || !trigger) return;
  gsap.from(targets, {
    opacity: 0,
    y: 32,
    duration: 1,
    ease: "power3.out",
    stagger: 0.08,
    scrollTrigger: { trigger, start: "top 82%" },
  });
}
