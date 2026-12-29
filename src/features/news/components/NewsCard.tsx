import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { CardLink } from "@/shared/ui/CardLink";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import type { NewsTeaser } from "../types";
import { HoverArrow } from "./HoverArrow";
import { NewsMeta } from "./NewsMeta";

const SHAPES = { wide: "aspect-[4/3]", tall: "aspect-[3/4]" } as const;

type Props = {
  article: NewsTeaser;
  lang: Locale;
  t: Pick<Dictionary, "example">;
  /** Shape of the photo; cards of both shapes next to each other keep the grid uneven. */
  shape?: keyof typeof SHAPES;
  sizes?: string;
  /** Heading level that follows the heading above the card. */
  as?: "h2" | "h3";
};

/** Photo with the title, topic and date below, plus the excerpt under a wide photo on large screens; links to the article page. Example articles carry a dashed label. */
export function NewsCard({ article: a, lang, t, shape = "wide", sizes = "(min-width: 1024px) 30vw, 80vw", as: Title = "h3" }: Props) {
  return (
    <article>
      <CardLink href={`/${lang}/news/${a.slug}`} className="group block">
        <div className={cn("news-window relative overflow-hidden rounded-[20px] bg-paper-2", SHAPES[shape])}>
          <div className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100">
            <Img src={a.cover} focus={a.focus} alt="" sizes={sizes} className="news-photo size-full object-cover" />
          </div>
          {a.example && <Placeholder label={t.example.label} className="absolute left-4 top-4 bg-paper/90" />}
          <HoverArrow />
        </div>
        <Title className="mt-5 font-display text-balance text-[25px] leading-[1.12] tracking-[-0.01em] text-forest xl:text-[28px]">{a.title}</Title>
        <NewsMeta article={a} lang={lang} className="mt-4 text-muted" />
        {shape === "wide" && <p className="mt-4 hidden text-[16px] leading-relaxed text-ink lg:line-clamp-4">{a.excerpt}</p>}
      </CardLink>
    </article>
  );
}
