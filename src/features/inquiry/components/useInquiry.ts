"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { useContact } from "@/shared/contact/ContactProvider";
import { waLink } from "@/shared/lib/whatsapp";
import { keepInCart, useCart, type CartLine } from "@/features/cart";
import type { ProductOption } from "../lib/product-options";
import { fieldOrder, validateInquiry, type InquiryErrors, type InquiryField, type InquiryInput } from "../lib/schema";
import { inquiryMessage } from "../lib/whatsapp-message";

type Status = { kind: "idle" } | { kind: "invalid" } | { kind: "sent"; href: string };

const read = (form: HTMLFormElement, products: readonly CartLine[]): InquiryInput => {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    name: text("name"),
    company: text("company"),
    email: text("email"),
    phone: text("phone"),
    country: text("country"),
    products,
    shipping: text("shipping"),
    message: text("message"),
  };
};

/**
 * What both quote forms share (the window on every page and the steps on
 * Contact): the cart, the errors, and sending. The browser checks with the same
 * rules as the server (lib/schema.ts), then WhatsApp opens with the request
 * written out. The cart stays as it is afterwards: WhatsApp still asks the
 * visitor to press send. Plan 3 adds sending by email.
 */
export function useInquiry({ lang, t, products }: { lang: Locale; t: Dictionary["inquiry"]; products: readonly ProductOption[] }) {
  const { whatsapp } = useContact();
  const base = useId();
  const lines = useCart();
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Forget products that have left the range since this visitor was here.
  useEffect(() => keepInCart(products.map((p) => p.slug)), [products]);

  const fieldId = (field: InquiryField) => `${base}-${field}`;
  const errorId = (field: InquiryField) => `${fieldId(field)}-error`;
  const errorText = (field: InquiryField) => {
    const code = errors[field];
    return code ? t.errors[code] : undefined;
  };
  /** aria-invalid + aria-describedby for one control. */
  const a11y = (field: InquiryField) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });

  // Fixing a field clears its message right away.
  const clear = (name: InquiryField) => {
    if (!errors[name]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  };
  const clearError = (event: FormEvent<HTMLFormElement>) => clear((event.target as HTMLInputElement).name as InquiryField);

  const validate = (form: HTMLFormElement) => validateInquiry(read(form, lines), products.map((p) => p.slug));

  /** Shows the messages and goes to the first one. `reveal` brings its field into view, e.g. by opening its step. */
  const showErrors = (found: InquiryErrors, reveal?: (field: InquiryField) => void) => {
    const first = fieldOrder(lines.map((l) => l.slug)).find((field) => found[field]);
    // render the messages first so the focused field already announces its error
    flushSync(() => {
      setErrors(found);
      setStatus({ kind: "invalid" });
      if (first) reveal?.(first);
    });
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  /** Opens WhatsApp with the request; false when something still has to be filled in. */
  const send = (form: HTMLFormElement, reveal?: (field: InquiryField) => void) => {
    const result = validate(form);
    if (!result.ok) {
      showErrors(result.errors, reveal);
      return false;
    }
    setErrors({});
    const names = new Map(products.map((p) => [p.slug, p.name]));
    const href = waLink(whatsapp, inquiryMessage(result.data, lang, t, (slug) => names.get(slug) ?? slug));
    window.open(href, "_blank", "noopener,noreferrer");
    setStatus({ kind: "sent", href });
    return true;
  };

  /** Back to a form without messages, e.g. when a step was completed. */
  const settle = () => {
    setErrors({});
    setStatus({ kind: "idle" });
  };

  // once the last message is gone there is nothing left to check
  const shown: Status = status.kind === "invalid" && !Object.keys(errors).length ? { kind: "idle" } : status;

  return { base, lines, status: shown, fieldId, errorId, errorText, a11y, clear, clearError, validate, showErrors, send, settle };
}
