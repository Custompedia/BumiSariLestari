import { cn } from "@/shared/lib/cn";
import { MultiLine } from "@/shared/ui/MultiLine";

type Props = { from: string; to: string; label: string; title?: string; tone: "dark" | "light"; className?: string };

/** Opens a chapter with where it starts and where it ends, in huge letters (ref. Delta Cafés, "1931 — 1945"). A section without `title` places its own `.chapter-title`. */
export function ChapterHead({ from, to, label, title, tone, className }: Props) {
  const dark = tone === "dark";
  const word = "font-display text-[23vw] leading-[0.9] tracking-[-0.045em] md:text-[13vw] min-[1920px]:text-[15.5rem]";
  return (
    <header className={cn("container-x relative", dark ? "text-paper" : "text-forest", className)}>
      <p className="chapter-words flex flex-col md:flex-row md:items-center md:justify-between md:gap-[3vw]">
        <span className={cn("chapter-from", word)}>{from}</span>
        <span className="my-3 flex flex-1 flex-col items-center gap-3 md:my-0 md:gap-5 md:pt-[1vw]">
          <span className="text-[13px] font-bold uppercase tracking-[0.18em]">{label}</span>
          <span aria-hidden="true" className={cn("chapter-line h-[2px] w-full", dark ? "bg-sun" : "bg-red")} />
        </span>
        <span className={cn("chapter-to self-end md:self-auto", word)}>{to}</span>
      </p>
      {title && (
        <h2 className="chapter-title mx-auto mt-12 max-w-[18ch] text-center font-display text-balance text-[clamp(2.1rem,4.4vw,5rem)] leading-[1.04] tracking-[-0.025em] md:mt-16">
          <MultiLine text={title} />
        </h2>
      )}
    </header>
  );
}
