import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { PageIntro } from "@/shared/ui/PageIntro";
import { PageShell } from "@/features/shell";
import { NewsBrowser } from "./components/NewsBrowser";
import { StoryCard } from "./components/StoryCard";
import { arrangeNews } from "./lib/arrange";
import { getAllNews } from "./lib/queries";
import { NewsPageMotion } from "./NewsPage.motion";
import { FeatureStory } from "./sections/FeatureStory";
import { FlagshipStories } from "./sections/FlagshipStories";
import { LatestStories } from "./sections/LatestStories";
import { NewsCover } from "./sections/NewsCover";

/**
 * News (ref. The Modern House, Mutina and Kinfolk): the flagship products
 * first, one on the cover and four in a row, then the newest article on a
 * screen of its own and the others in two uneven columns.
 */
export async function NewsPage({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.newsPage;
  const articles = await getAllNews(lang);
  const { cover, flagship, feature, latest } = arrangeNews(articles);
  if (!cover) {
    return (
      <PageShell lang={lang} t={t}>
        <PageIntro kicker={s.title} title={s.latest} lede={s.empty} />
      </PageShell>
    );
  }
  return (
    <PageShell lang={lang} t={t}>
      <NewsPageMotion as="div" className="bg-paper">
        <NewsBrowser
          title={s.title}
          note={articles.some((a) => a.example) ? s.examples : undefined}
          topics={[...new Set([cover, ...flagship, ...articles].flatMap((a) => a.category ?? []))]}
          items={articles.map((a) => ({ slug: a.slug, topic: a.category, card: <StoryCard article={a} lang={lang} /> }))}
          s={{ label: s.topicsLabel, all: s.allTopics, count: s.resultCount }}
          cover={<NewsCover article={cover} lang={lang} read={s.read} />}
        >
          {flagship.length > 0 && <FlagshipStories articles={flagship} lang={lang} title={s.flagship} />}
          {feature && <FeatureStory article={feature} lang={lang} read={s.read} />}
          {latest.length > 0 && <LatestStories articles={latest} lang={lang} title={s.latest} />}
        </NewsBrowser>
      </NewsPageMotion>
    </PageShell>
  );
}
