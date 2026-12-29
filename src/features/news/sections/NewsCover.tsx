import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import { Img } from "@/shared/ui/Img";
import type { NewsTeaser } from "../types";

/** The first flagship story on a photo from edge to edge (ref. The Modern House, Journal). It takes what the title leaves of the first screen. */
export function NewsCover({ article: a, lang, read }: { article: NewsTeaser; lang: Locale; read: string }) {
  return (
    <article data-intro className="news-cover group relative flex min-h-[27rem] grow flex-col items-center justify-end overflow-clip bg-forest-deep px-5 pb-28 pt-24 text-center text-paper md:min-h-[31rem] md:px-10 md:pb-14">
      <div className="absolute inset-x-0 -inset-y-[7%]">
        <Img src={a.cover} focus={a.focus} alt="" loading="eager" fetchPriority="high" sizes="max(100vw, 110vh)" className="news-cover-photo size-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-forest-deep/30" />
      <div className="tile-shade absolute inset-x-0 bottom-0 h-4/5" />
      <div className="news-cover-words relative flex flex-col items-center">
        {a.category && <p className="border-b border-paper/70 pb-1 text-[14px] font-bold">{a.category}</p>}
        <h2 className="mt-4 max-w-[17em] font-display text-balance text-[clamp(2.35rem,4.6vw,5.25rem)] leading-[1] tracking-[-0.025em] md:mt-5">
          <Link href={`/${lang}/news/${a.slug}`} className="after:absolute after:-inset-x-[100vw] after:-inset-y-[100svh]">
            {a.title}
          </Link>
        </h2>
        <p className="mt-4 max-w-[34rem] text-pretty text-[16px] leading-relaxed md:text-[18px]">{a.excerpt}</p>
        <span aria-hidden="true" className="mt-6 rounded-full border-[1.5px] border-paper px-6 py-3 text-[15px] font-bold leading-none transition-colors duration-300 group-hover:bg-paper group-hover:text-forest">
          {read}
        </span>
      </div>
    </article>
  );
}
