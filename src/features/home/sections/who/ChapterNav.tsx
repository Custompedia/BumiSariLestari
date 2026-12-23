"use client";

import { ScrollTrigger } from "@/shared/motion/gsap";
import { useLenis } from "@/shared/motion/SmoothScroll";
import { CHAPTERS_TRIGGER, settledAt } from "./chapters";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

/**
 * I–IV above the cards. Shown only while the cards are a sticky scene (see
 * .who-chapters in globals.css); the scene marks the current one with aria-current.
 */
export function ChapterNav({ label, titles }: { label: string; titles: string[] }) {
  const lenis = useLenis();
  const goTo = (i: number) => {
    const scene = ScrollTrigger.getById(CHAPTERS_TRIGGER);
    if (!scene) return;
    const top = scene.start + (scene.end - scene.start) * settledAt(i, titles.length);
    if (lenis.current) lenis.current.scrollTo(top, { duration: 1.4 });
    else window.scrollTo(0, top);
  };
  return (
    <nav aria-label={label} className="who-chapters">
      <ol className="flex items-center justify-center gap-8">
        {titles.map((title, i) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => goTo(i)}
              className="who-chapter flex cursor-pointer items-baseline gap-2 border-b border-transparent py-2 text-[14px] font-semibold text-paper/65 transition-colors duration-300 hover:text-paper aria-[current]:border-sun aria-[current]:text-paper"
            >
              <span className="font-display text-sun">{NUMERALS[i]}</span>
              {title}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
