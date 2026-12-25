"use client";

import type { ReactNode } from "react";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { catalogueHref } from "@/shared/contact/contact";
import { useContact } from "@/shared/contact/ContactProvider";
import { cn } from "@/shared/lib/cn";
import { waLink } from "@/shared/lib/whatsapp";
import { Download, WhatsApp } from "@/shared/ui/icons";
import { InquiryButton } from "./InquiryButton";
import { useStepAside } from "./useStepAside";

/**
 * Bottom bar on phones (< 768px): Quote, WhatsApp, Catalogue. It steps aside
 * while any [data-actionbar-avoid] block (the footer) is on
 * screen so it never covers that block's own buttons. `badge` is the number of
 * products in the cart.
 */
export function MobileActionBar({ t, badge }: { t: Dictionary["actions"]; badge?: ReactNode }) {
  const contact = useContact();
  const hidden = useStepAside("[data-actionbar-avoid]");

  const item = "flex items-center justify-center gap-1.5 rounded-full py-3 text-[13px] font-bold";
  return (
    <nav
      aria-label={t.barLabel}
      inert={hidden}
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 grid grid-cols-3 gap-1 rounded-full bg-forest-deep/95 p-1.5 text-paper shadow-[0_10px_30px_rgb(15_39_28/0.35)] backdrop-blur transition-transform duration-300 md:hidden",
        hidden && "translate-y-[calc(100%+1rem)]",
      )}
    >
      <InquiryButton className={cn(item, "relative bg-red text-white")}>
        {t.quoteShort}
        {badge}
      </InquiryButton>
      <a href={waLink(contact.whatsapp, t.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={item}>
        <WhatsApp className="size-4" />
        {t.whatsapp}
      </a>
      <a href={catalogueHref(contact, t.catalogueMessage)} target="_blank" rel="noopener noreferrer" className={item}>
        <Download className="size-4" />
        {t.catalogueShort}
      </a>
    </nav>
  );
}
