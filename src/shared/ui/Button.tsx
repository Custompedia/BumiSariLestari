import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const VARIANTS = {
  /** Request a Quote only (spec §2). */
  quote: "bg-red text-white hover:bg-red-deep",
  solid: "bg-forest text-paper hover:bg-forest-deep",
  "outline-light": "border-[1.5px] border-paper text-paper hover:bg-paper hover:text-forest",
  "outline-dark": "border-[1.5px] border-forest text-forest hover:bg-forest hover:text-paper",
} as const;

const SIZES = {
  sm: "px-5 py-3 text-[14px]",
  md: "px-6 py-4 text-[16px]",
} as const;

type Style = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
};

/** Classes of a pill button, for elements that are not a plain link (InquiryButton, the form's submit button). */
export const buttonClass = ({ variant = "quote", size = "md", className }: Style = {}) =>
  cn(
    "inline-flex items-center justify-center gap-2.5 rounded-full font-bold leading-none transition-colors duration-200",
    VARIANTS[variant],
    SIZES[size],
    className,
  );

type Props = Style & {
  href: string;
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  /** Opens in a new tab (WhatsApp, PDFs). */
  external?: boolean;
  children: ReactNode;
};

/** Pill-shaped link styled as a button. */
export function Button({ href, variant, size, icon, iconPosition = "end", external, className, children }: Props) {
  const classes = buttonClass({ variant, size, className });
  const content = (
    <>
      {iconPosition === "start" && icon}
      {children}
      {iconPosition === "end" && icon}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
