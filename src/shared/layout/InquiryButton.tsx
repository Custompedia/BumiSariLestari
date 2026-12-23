"use client";

import type { ReactNode } from "react";
import { openInquiry } from "./inquiry";

type Props = {
  className?: string;
  /** Runs first, e.g. to close the mobile menu. */
  onClick?: () => void;
  children: ReactNode;
};

/** Request a Quote (spec §5): opens the form in a modal over the current page. */
export function InquiryButton({ className, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        onClick?.();
        openInquiry();
      }}
      className={className}
    >
      {children}
    </button>
  );
}
