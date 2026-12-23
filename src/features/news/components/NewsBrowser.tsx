"use client";

import { Fragment, useState, type ReactNode } from "react";
import { fill } from "@/shared/lib/fill";
import { cn } from "@/shared/lib/cn";
import { ScrollTrigger } from "@/shared/motion/gsap";
import { StoryGrid } from "./StoryGrid";

type Props = {
  title: string;
  /** Marks a page that still shows sample articles. */
  note?: string;
  topics: string[];
  /** Every article as a card, for the list of one topic. */
  items: { slug: string; topic?: string; card: ReactNode }[];
  s: { label: string; all: string; count: string };
  /** Fills the first screen under the title. */
  cover: ReactNode;
  /** The rest of the page while no topic is chosen. */
  children: ReactNode;
};

/**
 * Title and topics, written as one sentence (ref. Kinfolk), above the cover.
 * A topic replaces the whole page below by the articles it has.
 */
export function NewsBrowser({ title, note, topics, items, s, cover, children }: Props) {
  const [topic, setTopic] = useState<string | null>(null);
  const found = items.filter((i) => i.topic === topic);
  const choose = (next: string | null) => {
    setTopic(next);
    // the page changes height; what is below has to be measured again
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  return (
    <>
      <div className={cn("flex flex-col", !topic && "min-h-svh")}>
        <div className="container-x relative pb-8 pt-[6.75rem] text-center md:pb-10 md:pt-[7.25rem]">
          <h1 data-intro className="news-title font-display text-[clamp(4rem,min(9vw,17svh),10rem)] leading-[0.95] tracking-[-0.035em] text-forest">
            {title}
          </h1>
          {topics.length > 1 && (
            <div data-intro role="group" aria-label={s.label} className="news-soft mt-4 font-display text-[clamp(1.3rem,2vw,2.1rem)] leading-[1.35] tracking-[-0.01em] text-forest md:mt-5">
              {[null, ...topics].map((name, i) => (
                <Fragment key={name ?? ""}>
                  {i > 0 && ", "}
                  <button
                    type="button"
                    aria-pressed={topic === name}
                    onClick={() => choose(name)}
                    className="cursor-pointer py-1.5 underline decoration-transparent decoration-[1.5px] underline-offset-[0.3em] transition-colors duration-300 hover:decoration-current aria-pressed:text-red-deep aria-pressed:decoration-current"
                  >
                    {name ?? s.all}
                  </button>
                </Fragment>
              ))}
            </div>
          )}
          {note && (
            <p data-intro className="news-soft mt-4 text-[13px] text-muted min-[1700px]:absolute min-[1700px]:bottom-10 min-[1700px]:right-14 min-[1700px]:mt-0" data-placeholder>
              {note}
            </p>
          )}
        </div>
        <div className={topic ? "hidden" : "flex grow flex-col"}>{cover}</div>
      </div>
      <p role="status" className="sr-only">
        {topic && fill(s.count, { count: found.length })}
      </p>
      {topic && (
        <div key={topic} className="container-x min-h-[60svh] pb-28 pt-4 md:pb-40">
          <StoryGrid items={found.map((i) => ({ key: i.slug, card: i.card }))} className="news-found" />
        </div>
      )}
      <div className={topic ? "hidden" : undefined}>{children}</div>
    </>
  );
}
