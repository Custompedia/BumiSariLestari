"use client";

import { useContact } from "@/shared/contact/ContactProvider";
import { cn } from "@/shared/lib/cn";
import { waLink } from "@/shared/lib/whatsapp";
import { WhatsApp } from "@/shared/ui/icons";
import { useStepAside } from "./useStepAside";

/**
 * Round WhatsApp button, bottom right, from 768px up (phones use
 * MobileActionBar). It steps aside at the end of the page (data-float-avoid),
 * where the footer shows the number in large type.
 */
export function WhatsAppFloat({ label, message }: { label: string; message: string }) {
  const { whatsapp } = useContact();
  const aside = useStepAside("[data-float-avoid]");
  return (
    <a
      href={waLink(whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      inert={aside}
      className={cn(
        "fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-leaf text-white shadow-[0_10px_30px_rgb(15_39_28/0.35)] transition-[transform,opacity] duration-300 hover:scale-105 md:grid",
        aside && "scale-75 opacity-0",
      )}
    >
      <WhatsApp className="size-6" />
    </a>
  );
}
