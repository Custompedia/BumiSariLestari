import { gsap } from "./gsap";

/**
 * A photo in a sticky scene keeps settling, slowly, for as long as it can be
 * seen: without it the screen stands dead still between two wipes. `from` and
 * `to` are screens of scrolling, counted from the moment `trigger` reaches the
 * top of the window (negative: while it is still coming up).
 */
export function drift(photo: Element | null, trigger: Element, from: number, to: number) {
  const at = (screens: number) => () => `top${screens < 0 ? "-=" : "+="}${Math.abs(screens) * window.innerHeight} top`;
  gsap.fromTo(photo, { scale: 1.24 }, { scale: 1, ease: "none", scrollTrigger: { trigger, start: at(from), end: at(to), scrub: true, invalidateOnRefresh: true } });
}
