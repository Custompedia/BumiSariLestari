import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { PageShell } from "@/features/shell";
import { ArticleBody } from "./components/ArticleBody";
import { NewsCard } from "./components/NewsCard";
import { NewsMeta } from "./components/NewsMeta";
import { getMoreNews } from "./lib/queries";
import { ArticleHeadMotion } from "./NewsDetailPage.motion";
import type { NewsDetail } from "./types";

const MORE = 2;

/** One article: title, a cover that opens to the full width, the text in one column, two more articles. */
export async function NewsDetailPage({ article: a, lang, t }: { article: NewsDetail; lang: Locale; t: Dictionary }) {
  const s = t.newsPage;
  const more = await getMoreNews(a.slug, MORE, lang);
  const people = [a.author && fill(s.by, { name: [a.author.name, a.author.role].filter(Boolean).join(", ") }), a.reviewer && fill(s.reviewedBy, { name: a.reviewer })].filter(Boolean);
  // an article has its own slug in each language; without a translation the switch leads to the list
  const other: Locale = lang === "en" ? "id" : "en";
  return (
    <PageShell lang={lang} t={t} switchHref={a.paths[other] ?? `/${other}/news`}>
      {a.jsonLd !== undefined && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(a.jsonLd).replace(/</g, "\\u003c") }} />}
      <article>
        <ArticleHeadMotion as="div" className="overflow-clip bg-paper pt-32 md:pt-40">
          <div className="container-x">
            <Link data-intro href={`/${lang}/news`} className="article-fade group -my-2.5 inline-flex items-center gap-2 py-2.5 text-[15px] font-bold text-forest">
              <ArrowRight className="size-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
              {s.back}
            </Link>
            <h1 data-intro className="article-title mt-8 max-w-[18ch] font-display text-balance text-[clamp(2.6rem,7vw,7.75rem)] leading-[0.98] tracking-[-0.03em] text-forest md:mt-10">{a.title}</h1>
            <div data-intro className="article-fade mt-8 flex flex-wrap items-center gap-4">
              <NewsMeta article={a} lang={lang} className="text-muted" />
              {a.example && <Placeholder label={t.example.label} />}
            </div>
          </div>
          <div data-intro className="article-fade mt-12 md:mt-16">
            <div className="article-cover h-[62svh] overflow-hidden bg-paper-2 md:h-[86svh]">
              <Img src={a.cover} focus={a.focus} alt={a.coverAlt ?? ""} loading="eager" fetchPriority="high" sizes="max(100vw, 160vh)" className="article-photo size-full object-cover" />
            </div>
          </div>
        </ArticleHeadMotion>
        <div className="bg-paper pb-24 pt-16 md:pb-36 md:pt-24">
          <div className="mx-auto w-full max-w-[47rem] px-5 md:px-10">
            {a.lede && <p className="mb-10 font-display text-pretty text-[clamp(1.5rem,2.5vw,2.1rem)] leading-[1.28] tracking-[-0.01em] text-forest md:mb-14">{a.lede}</p>}
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 text-[18px] leading-[1.7]">
              <ArticleBody sections={a.sections} />
            </div>
            {(people.length > 0 || a.sources.length > 0 || a.aiNote) && (
              <footer className="mt-16 grid gap-4 border-t border-forest/20 pt-8 text-[15px] leading-relaxed text-muted">
                {people.length > 0 && <p>{people.join(" · ")}</p>}
                {a.sources.length > 0 && (
                  <div>
                    <h2 className="font-bold text-forest">{s.sources}</h2>
                    <ol className="mt-2 list-decimal pl-5">
                      {a.sources.map((source) => (
                        <li key={source.url} className="pl-1">
                          <a href={source.url} target="_blank" rel="noopener" className="underline underline-offset-4">
                            {source.title}
                          </a>
                          {source.publisher && `, ${source.publisher}`}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {a.aiNote && <p>{a.aiNote.href ? <a href={a.aiNote.href} className="underline underline-offset-4">{a.aiNote.text}</a> : a.aiNote.text}</p>}
              </footer>
            )}
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="bg-paper-2 py-20 md:py-32">
          <div className="container-x">
            <h2 className="font-display text-[clamp(2.5rem,6vw,6rem)] leading-none tracking-[-0.03em] text-forest">{s.more}</h2>
            <ul className="mt-10 grid list-none gap-x-6 gap-y-14 md:mt-14 md:grid-cols-2">
              {more.map((article) => (
                <li key={article.slug}>
                  <NewsCard article={article} lang={lang} t={t} sizes="(min-width: 768px) 60vw, 120vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </PageShell>
  );
}
