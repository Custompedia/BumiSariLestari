import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { NewsSlider, getLatestNews, newsDate } from "@/features/news";
import { LatestNewsMotion } from "./LatestNews.motion";

const COUNT = 3;

/**
 * 06 Latest News (ref. Delta Cafés, top of the Journal): the three newest
 * articles from Artikel Flow on full-screen photos. The section holds still
 * until all three have been scrolled through. Without articles there is no
 * section.
 */
export async function LatestNews({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.latestNews;
  const articles = await getLatestNews(COUNT, lang);
  if (!articles.length) return null;
  const slides = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
    date: a.date,
    dateText: newsDate(a.date, lang),
    example: a.example ? t.example.label : undefined,
    photo: <Img src={a.cover} focus={a.focus} alt="" sizes="max(100vw, 178vh)" className="size-full object-cover" />,
    thumb: <Img src={a.cover} focus={a.focus} alt="" sizes="100px" className="absolute inset-0 size-full object-cover" />,
  }));
  return (
    <LatestNewsMotion id="latest-news" className="relative isolate overflow-clip bg-paper text-paper">
      <h2 className="sr-only">{s.title}</h2>
      <NewsSlider slides={slides} href={`/${lang}/news`} s={{ read: s.read, link: s.link, slider: s.slider }}>
        <div aria-hidden="true" className="news-label-center pointer-events-none absolute inset-x-0 top-[30%] hidden justify-center">
          <div className="relative">
            <span className="absolute -inset-x-16 -inset-y-7 rounded-full bg-forest-deep/70 blur-2xl" />
            <Kicker tone="bright" className="relative">
              {s.kicker}
            </Kicker>
          </div>
        </div>
        <div aria-hidden="true" className="container-x pointer-events-none absolute inset-x-0 top-28 md:top-32">
          <Kicker tone="bright" className="news-label-corner w-fit">
            {s.kicker}
          </Kicker>
        </div>
      </NewsSlider>
    </LatestNewsMotion>
  );
}
