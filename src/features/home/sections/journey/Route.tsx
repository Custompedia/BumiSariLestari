"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/shared/motion/gsap";
import { cardPoints, drawnAt, roundedPath, type Box } from "./geometry";

const SAMPLES = 400;
/** Height on the screen that the pen keeps to while drawing: low, so the line runs ahead of the reader. */
const PEN = 0.86;
/** Seconds the pen takes to catch up with the scroll (which Lenis already smooths). */
const CATCH_UP = 0.2;

type Shape = { d: string; light: (Box & { r: number })[] };

/** Reads the cards and the last icon and lays the line through them. */
function measure(root: HTMLElement): Shape | null {
  const origin = root.getBoundingClientRect();
  const box = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
  };
  const start = root.querySelector("[data-route-start]");
  const cardEls = [...root.querySelectorAll("[data-route-card]")];
  const icon = cardEls.at(-1)?.querySelector(".journey-icon");
  if (!start || !icon) return null;

  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const cards = cardEls.map(box);
  const s = box(start);
  const points = cardPoints([s.x + s.w / 2, s.y], cards, box(icon), wide);
  const radius = parseFloat(getComputedStyle(cardEls[0].firstElementChild!).borderRadius) || 0;
  return {
    d: roundedPath(points, wide ? 90 : 34),
    light: cards.map((c) => ({ ...c, r: radius })),
  };
}

/**
 * The line through How We Work: it leaves the title, winds through the four
 * cards and stops at the ship, drawn by the scroll. Red on paper, yellow on
 * the photos: the same line twice, the light one clipped to the cards. Reduced
 * motion shows it finished.
 */
export function Route() {
  const ref = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const update = () => {
      const next = measure(root);
      setShape((now) => (now && next && now.d === next.d ? now : next));
    };
    const ro = new ResizeObserver(update);
    ro.observe(root);
    root.querySelectorAll("[data-route-card]").forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = ref.current;
    const root = svg?.parentElement;
    if (!svg || !root || !shape || prefersReducedMotion()) return;
    const lines = [...svg.querySelectorAll<SVGPathElement>(".journey-line")];
    const pens = [...svg.querySelectorAll<SVGCircleElement>(".journey-pen")];
    const length = lines[0].getTotalLength();
    const heights = Array.from({ length: SAMPLES + 1 }, (_, i) => lines[0].getPointAtLength((length * i) / SAMPLES).y);
    const state = { at: 0 };
    const draw = () => {
      const { x, y } = lines[0].getPointAtLength(length * state.at);
      lines.forEach((l) => (l.style.strokeDashoffset = String(length * (1 - state.at))));
      pens.forEach((c) => {
        c.setAttribute("cx", String(x));
        c.setAttribute("cy", String(y));
        c.style.opacity = state.at > 0 ? "1" : "0";
      });
    };
    const target = () => drawnAt(heights, window.innerHeight * PEN - root.getBoundingClientRect().top);
    lines.forEach((l) => (l.style.strokeDasharray = String(length)));
    state.at = target();
    draw();
    const follow = () => gsap.to(state, { at: target(), duration: CATCH_UP, ease: "power2.out", overwrite: true, onUpdate: draw });
    const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onUpdate: follow, onRefresh: follow, onLeave: follow, onLeaveBack: follow });
    return () => {
      st.kill();
      gsap.killTweensOf(state);
    };
  }, [shape]);

  const strokes = (tone: string) => (
    <>
      <path className="journey-line" d={shape?.d} fill="none" stroke={tone} strokeWidth={2} strokeLinecap="round" />
      <circle className="journey-pen" r={6} fill={tone} opacity={0} />
    </>
  );
  return (
    <svg ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] size-full">
      {shape && (
        <>
          <clipPath id="journey-route-light">
            {shape.light.map((b) => (
              <rect key={b.y} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} />
            ))}
          </clipPath>
          {strokes("var(--color-red)")}
          <g clipPath="url(#journey-route-light)">{strokes("var(--color-sun)")}</g>
        </>
      )}
    </svg>
  );
}
