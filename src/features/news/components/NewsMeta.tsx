import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import { newsDate } from "../lib/queries";
import type { NewsTeaser } from "../types";

/** The topic in a pill, a short line and the date. */
export function NewsMeta({ article: a, lang, className }: { article: NewsTeaser; lang: Locale; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[14px]", className)}>
      {a.category && (
        <>
          <span className="rounded-full border border-current px-3 py-1 font-semibold leading-tight">{a.category}</span>
          <span aria-hidden="true" className="h-px w-4 bg-current lg:max-xl:hidden" />
        </>
      )}
      <time dateTime={a.date}>{newsDate(a.date, lang)}</time>
    </p>
  );
}
