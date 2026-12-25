import type { Dictionary } from "@/shared/i18n/get-dictionary";

/**
 * Says that a page was opened through the dashboard's Preview link: a draft, or the live page once the link is over.
 * A thin strip along the top edge, inside the header's own padding, so it covers nothing. It never takes a click.
 */
export function PreviewBar({ draft, t }: { draft: boolean; t: Dictionary["preview"] }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-[90]">
      <p className="flex items-center justify-center gap-x-3 bg-forest-deep px-4 py-0.5 text-center text-[12px] leading-[18px] text-paper">
        {draft ? (
          <>
            <span className="font-bold">{t.draft}</span>
            <span className="text-paper/80">{t.note}</span>
          </>
        ) : (
          t.expired
        )}
      </p>
    </div>
  );
}
