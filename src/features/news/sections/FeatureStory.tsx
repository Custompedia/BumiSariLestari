import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import { Img } from "@/shared/ui/Img";
import { TopicLine } from "../components/TopicLine";
import type { NewsTeaser } from "../types";
import { FeatureMotion } from "./FeatureStory.motion";

/**
 * The newest article: a large title over a small photo (ref. Kinfolk), which
 * opens to the whole screen with the scroll (ref. The Modern House, film band).
 * Layout while it moves: globals.css, ".feature-". Without motion the parts
 * stand below each other.
 */
export function FeatureStory({ article: a, lang, read }: { article: NewsTeaser; lang: Locale; read: string }) {
  const href = `/${lang}/news/${a.slug}`;
  return (
    <FeatureMotion className="feature bg-leaf-soft">
      <article className="feature-stage">
        <div className="feature-head container-x text-center text-forest">
          <TopicLine article={a} lang={lang} />
          <h2 className="mx-auto mt-5 max-w-[12em] font-display text-balance text-[clamp(2.9rem,min(7.4vw,13svh),8.5rem)] leading-[0.96] tracking-[-0.035em]">
            <Link href={href}>{a.title}</Link>
          </h2>
        </div>
        {/* The title above is the same link, so this one stays out of the tab order. */}
        <Link href={href} tabIndex={-1} aria-hidden="true" className="feature-window">
          <Img src={a.cover} focus={a.focus} alt="" sizes="max(100vw, 178vh)" className="feature-photo size-full object-cover" />
          <span className="feature-shade" />
        </Link>
        <div className="feature-words">
          <p className="mx-auto max-w-[24em] font-display text-balance text-[clamp(1.6rem,3vw,3.25rem)] leading-[1.14] tracking-[-0.015em]">{a.excerpt}</p>
          <span aria-hidden="true" className="feature-read mt-7 inline-block rounded-full border-[1.5px] border-current px-6 py-3 text-[15px] font-bold leading-none">
            {read}
          </span>
        </div>
      </article>
    </FeatureMotion>
  );
}
