"use client";

import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Quote } from "@/shared/ui/icons";
import { InquiryButton } from "./InquiryButton";
import { useStepAside } from "./useStepAside";

/**
 * Request a Quote on every page: a square tab in the middle of the right edge
 * (ref. Sajiwa, Book a Visit), from 768px up. Phones have the button in
 * MobileActionBar. It steps aside while the same form is on the page itself
 * (data-quote-avoid, Contact). `badge` is the number of products in the cart.
 */
export function InquiryTab({ label, badge }: { label: string; badge?: ReactNode }) {
  const aside = useStepAside("[data-quote-avoid]");
  return (
    <InquiryButton
      className={cn(
        "fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3.5 rounded-l-md border border-r-0 border-paper/40 bg-red px-2 pb-5 pt-4 text-white shadow-[0_10px_30px_-10px_rgb(15_39_28/0.6)] transition-[background-color,padding,translate,visibility] duration-300 hover:bg-red-deep hover:pr-4 focus-visible:-outline-offset-4 md:flex xl:px-3 xl:hover:pr-5",
        aside && "invisible translate-x-full",
      )}
    >
      <Quote className="size-5" />
      <span className="rotate-180 text-[13px] font-bold uppercase tracking-[0.16em] whitespace-nowrap [writing-mode:vertical-rl]">{label}</span>
      {badge}
    </InquiryButton>
  );
}
