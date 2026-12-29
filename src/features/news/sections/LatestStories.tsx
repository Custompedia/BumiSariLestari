import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import { Img } from "@/shared/ui/Img";
import { MultiLine } from "@/shared/ui/MultiLine";
import { newsDate } from "../lib/queries";
import type { NewsTeaser } from "../types";
import { StoriesMotion } from "./stories.motion";

/** Two columns that never line up: a wide photo next to a narrow tall one, then the other way round. */
const SHAPES = [
  { item: "", photo: "aspect-[3/2]" },
  { item: "lg:mt-40 lg:w-[70%]", photo: "aspect-[4/5]" },
  { item: "lg:-mt-48 lg:ml-auto lg:w-[70%]", photo: "aspect-[4/5]" },
  { item: "lg:mt-40", photo: "aspect-[3/2]" },
] as const;

/** The other articles, newest first (ref. Mutina, Journal): date on the left, title on the right. */
export function LatestStories({ articles, lang, title }: { articles: readonly NewsTeaser[]; lang: Locale; title: string }) {
  return (
    <StoriesMotion className="overflow-clip bg-paper pb-28 pt-24 md:pb-44 md:pt-40">
      <div className="container-x">
        <h2 className="stories-title font-display text-balance text-[clamp(2.75rem,7vw,8rem)] leading-[0.96] tracking-[-0.03em] text-forest">
          <MultiLine text={title} />
        </h2>
        <ul className="mt-14 grid list-none gap-x-[6vw] gap-y-16 md:mt-24 lg:grid-cols-2 lg:gap-y-28">
          {articles.map((a, i) => {
            const shape = SHAPES[i % SHAPES.length];
            return (
              <li key={a.slug} className={cn("latest-item", shape.item)}>
                <article>
                  <Link href={`/${lang}/news/${a.slug}`} className="group block">
                    <div data-cursor="read" className={cn("overflow-hidden rounded-[14px] bg-paper-2 md:rounded-[20px]", shape.photo)}>
                      <div className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100">
                        <Img src={a.cover} focus={a.focus} alt="" sizes="(min-width: 1024px) 60vw, 115vw" className="story-photo size-full object-cover" />
                      </div>
                    </div>
                    <div className="mt-5 grid gap-x-6 gap-y-2 border-t border-forest/25 pt-4 md:grid-cols-[30%_minmax(0,1fr)]">
                      <p className="text-[14px] leading-snug text-muted md:pt-1.5">
                        <time dateTime={a.date}>{newsDate(a.date, lang)}</time>
                        {a.category && <span className="font-bold max-md:before:content-[',_'] md:mt-1 md:block">{a.category}</span>}
                      </p>
                      <h3 className="font-display text-balance text-[26px] leading-[1.1] tracking-[-0.015em] text-forest underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-300 group-hover:decoration-current md:text-[32px] xl:text-[38px]">{a.title}</h3>
                    </div>
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </StoriesMotion>
  );
}
