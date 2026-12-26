"use client";

import { useState, type ReactNode } from "react";

type Panel = { id: string; title: string; point: string; text: string; icon: ReactNode; photo: ReactNode; note: ReactNode };

/**
 * Four photos that share one row (a column on phones). The open one is wide;
 * pointing at another, tapping it or reaching it with the keyboard opens that
 * one instead. The row keeps its size, so the page never moves. Sizes and
 * transitions: globals.css, ".stage-panel".
 */
export function StagePanels({ panels }: { panels: Panel[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ol className="stage-panels m-0 h-[33rem] list-none p-0 lg:h-auto lg:min-h-0 lg:flex-1">
      {panels.map((p, i) => (
        <li key={p.id} data-open={i === open} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} className="stage-panel relative overflow-hidden rounded-[18px] bg-forest-deep text-paper lg:rounded-[24px]">
          <div className="stage-panel-photo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">{p.photo}</div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.72)_0%,rgb(15_39_28/0.2)_38%,rgb(15_39_28/0.3)_50%,rgb(15_39_28/0.86)_100%)]" />
          <div className="stage-panel-shade absolute inset-0 bg-forest-deep/40" />

          <h3 className="absolute left-5 right-16 top-4 m-0 lg:left-4 lg:right-3 lg:top-5 xl:left-6 xl:top-6">
            <button
              type="button"
              aria-expanded={i === open}
              aria-controls={`stage-panel-${p.id}`}
              onClick={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              className="flex items-baseline gap-3 text-left font-display text-[20px] leading-[1.15] outline-offset-8 after:absolute after:-inset-x-6 after:-inset-y-6 lg:block lg:text-[clamp(17px,1.6vw,26px)]"
            >
              <span aria-hidden="true" className="text-[16px] text-sun lg:mb-3 lg:block lg:text-[18px]">0{i + 1}</span>
              {p.title}
            </button>
          </h3>
          <span aria-hidden="true" className="pointer-events-none absolute right-5 top-4 lg:right-4 xl:right-6 xl:top-5">{p.icon}</span>

          <div id={`stage-panel-${p.id}`} className="stage-panel-words pointer-events-none absolute bottom-0 left-0 p-5 lg:px-4 xl:p-6">
            <p className="font-display text-[clamp(1.9rem,3.4vw,3.6rem)] leading-[1] tracking-[-0.02em]">{p.point}</p>
            <p className="mt-2.5 max-w-[32rem] text-[15px] leading-normal md:leading-relaxed text-paper/90 md:text-[17px]">{p.text}</p>
            {p.note}
          </div>
        </li>
      ))}
    </ol>
  );
}
