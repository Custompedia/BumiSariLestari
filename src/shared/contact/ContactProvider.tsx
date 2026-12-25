"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ContactLinks } from "./contact";

const Context = createContext<ContactLinks | null>(null);

/** Gives the WhatsApp number and the catalogue to client components; the page shell reads them on the server. */
export function ContactProvider({ value, children }: { value: ContactLinks; children: ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

export function useContact() {
  const contact = useContext(Context);
  if (!contact) throw new Error("useContact needs a <ContactProvider> above it");
  return contact;
}
