import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import { newsDate } from "../lib/queries";
import type { NewsTeaser } from "../types";

/** "Quality, December 10, 2026" in small type. */
export function TopicLine({ article: a, lang, className }: { article: NewsTeaser; lang: Locale; className?: string }) {
  return (
    <p className={cn("text-[14px] leading-snug", className)}>
      {a.category && <span className="topic font-bold after:content-[',_']">{a.category}</span>}
      <time dateTime={a.date}>{newsDate(a.date, lang)}</time>
    </p>
  );
}
