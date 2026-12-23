import type { Locale } from "@/shared/i18n/config";
import { StoryCard } from "../components/StoryCard";
import { StoryGrid } from "../components/StoryGrid";
import type { NewsTeaser } from "../types";
import { StoriesMotion } from "./stories.motion";

/** The other flagship products, one portrait story each (ref. Kinfolk, Stories). */
export function FlagshipStories({ articles, lang, title }: { articles: readonly NewsTeaser[]; lang: Locale; title: string }) {
  return (
    <StoriesMotion className="overflow-clip bg-paper pb-24 pt-20 md:pb-36 md:pt-32">
      <div className="container-x">
        <h2 className="stories-title text-center font-display text-balance text-[clamp(2.25rem,4.6vw,5rem)] leading-none tracking-[-0.025em] text-forest">{title}</h2>
        <StoryGrid items={articles.map((a) => ({ key: a.slug, card: <StoryCard article={a} lang={lang} /> }))} className="mt-12 md:mt-20" />
      </div>
    </StoriesMotion>
  );
}
