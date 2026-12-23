"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onOpenInquiry } from "@/shared/layout/inquiry";
import { startCart } from "@/features/cart";
import { INQUIRY_ID } from "@/shared/layout/nav";
import { useLenis } from "@/shared/motion/SmoothScroll";
import { Close } from "@/shared/ui/icons";

type Props = {
  titleId: string;
  closeLabel: string;
  /** Products that go into an empty cart when the window opens (product detail page). */
  startWith?: readonly string[];
  children: ReactNode;
};

const NONE: readonly string[] = [];

/**
 * The window around the quote form: a native modal <dialog>, so the browser
 * keeps focus inside, closes it on Escape and gives focus back afterwards. It
 * also closes on a click next to it. What was typed stays until the visitor
 * leaves the page. /en#inquiry opens it directly. Its movement is in
 * globals.css.
 */
export function InquiryModal({ titleId, closeLabel, startWith = NONE, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const dialog = ref.current!;
    const smooth = lenis;
    let frame = 0;
    const open = () => {
      // next frame: a mobile menu that closes with this click first gives scrolling back
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (dialog.open) return;
        startCart(startWith);
        dialog.showModal();
        smooth.current?.stop();
        // the title instead of the first field, which would open the keyboard on phones
        document.getElementById(titleId)?.focus({ preventScroll: true });
      });
    };
    const fromHash = () => {
      if (window.location.hash === `#${INQUIRY_ID}`) open();
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    const off = onOpenInquiry(open);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
      off();
      if (dialog.open) smooth.current?.start();
    };
  }, [lenis, titleId, startWith]);

  const close = () => ref.current?.close();
  const onClose = () => {
    lenis.current?.start();
    if (window.location.hash === `#${INQUIRY_ID}`) history.replaceState(history.state, "", window.location.pathname + window.location.search);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // only a press that starts on the backdrop: selecting text may end outside the window
      onPointerDown={(e) => e.target === e.currentTarget && close()}
      data-lenis-prevent
      className="inquiry-dialog m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-paper text-ink md:h-[min(92svh,56rem)] md:w-[min(92vw,76rem)] md:rounded-[20px] lg:rounded-[28px]"
    >
      {children}
      <button type="button" onClick={close} aria-label={closeLabel} className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-forest/25 bg-paper text-forest transition-colors duration-200 hover:bg-forest hover:text-paper md:right-5 md:top-5">
        <Close className="size-5" />
      </button>
    </dialog>
  );
}
