import type { Locale } from "@/shared/i18n/config";
import { CardLink } from "@/shared/ui/CardLink";
import { Img } from "@/shared/ui/Img";
import type { NewsTeaser } from "../types";
import { TopicLine } from "./TopicLine";

/** Portrait photo with topic, title and one sentence below (ref. Kinfolk, Stories). */
export function StoryCard({ article: a, lang }: { article: NewsTeaser; lang: Locale }) {
  return (
    <article>
      <CardLink href={`/${lang}/news/${a.slug}`} className="group block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[14px] bg-paper-2 md:rounded-[20px]">
          <div className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:group-hover:scale-100">
            <Img src={a.cover} focus={a.focus} alt="" sizes="(min-width: 1024px) 36vw, 70vw" className="story-photo size-full object-cover" />
          </div>
        </div>
        <TopicLine article={a} lang={lang} className="mt-4 text-muted max-md:[&_.topic]:block max-md:[&_.topic]:after:hidden" />
        <h3 className="mt-2 font-display text-balance text-[21px] leading-[1.12] tracking-[-0.01em] text-forest underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors duration-300 group-hover:decoration-current md:text-[27px] xl:text-[30px]">{a.title}</h3>
        <p className="mt-3 hidden text-[16px] leading-relaxed text-ink md:line-clamp-4">{a.excerpt}</p>
      </CardLink>
    </article>
  );
}
