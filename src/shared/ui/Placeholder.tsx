import { cn } from "@/shared/lib/cn";

/**
 * Marks content the client has not confirmed yet (spec §11). Find them all
 * before launch with: grep -r "placeholder: true" src
 */
export function Placeholder({ label, tone = "dark", className }: { label: string; tone?: "dark" | "light"; className?: string }) {
  return (
    <span
      data-placeholder
      className={cn(
        "inline-flex w-fit items-center rounded-full border border-dashed px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
        tone === "dark" ? "border-ink/30 text-muted" : "border-paper/40 text-paper/80",
        className,
      )}
    >
      {label}
    </span>
  );
}
