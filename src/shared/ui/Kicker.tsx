import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const TONES = { red: "text-red-deep", sun: "text-sun", leaf: "text-leaf", paper: "text-paper/90", bright: "text-paper" } as const;

type Props = HTMLAttributes<HTMLParagraphElement> & { children: ReactNode; tone?: keyof typeof TONES };

/** Small uppercase label above a heading ("02 — The Harvest"). Extra attributes (e.g. data-intro) pass through. */
export function Kicker({ children, tone = "red", className, ...rest }: Props) {
  return (
    <p className={cn("text-[13px] font-bold uppercase tracking-[0.18em]", TONES[tone], className)} {...rest}>
      {children}
    </p>
  );
}
