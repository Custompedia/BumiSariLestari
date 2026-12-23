import { parseNumber } from "../lib/parse-number";
import { gsap } from "./gsap";

/**
 * Counts the number inside `el` up from 0 when it scrolls into view, keeping
 * the text around it ("2×", "120 t", "1,500+"). Elements marked data-static
 * (placeholder values such as "00"), ranges ("8–10°C") and text without a number
 * are left alone.
 * Steps are formatted for the page language; the original text is restored
 * verbatim when the count ends.
 */
export function countUp(el: HTMLElement) {
  if (el.dataset.static !== undefined) return;
  const original = el.textContent ?? "";
  // [\s\S] instead of the `s` flag: tsconfig targets ES2017
  const match = original.match(/^(\D*)(\d(?:[\d.,]*\d)?)([\s\S]*)$/);
  const parsed = match && parseNumber(match[2]);
  if (!match || !parsed) return;
  const [, before, , after] = match;
  if (/^[–-]\d/.test(after)) return;
  const { value: target, decimals } = parsed;
  const format = new Intl.NumberFormat(document.documentElement.lang || undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const state = { v: 0 };
  const render = () => {
    el.textContent = `${before}${format.format(state.v)}${after}`;
  };
  // Start from 0 right away so the final value never flashes before the count begins.
  render();
  gsap.to(state, {
    v: target,
    duration: 1.6,
    ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 85%" },
    onUpdate: render,
    onComplete: () => {
      el.textContent = original;
    },
  });
}
