"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { openInquiry } from "@/shared/layout/inquiry";
import { fill } from "@/shared/lib/fill";
import { buttonClass } from "@/shared/ui/Button";
import { Cart, Check } from "@/shared/ui/icons";
import { quantityValue, startAmount, type Amount } from "../lib/cart";
import { putInCart, useCart } from "../store";
import { AmountField, type AmountCopy } from "./AmountField";

export type AddToCartCopy = Pick<Dictionary["cart"], "add" | "update" | "view" | "added" | "invalid"> & AmountCopy;

/**
 * Quantity, unit and the cart button on a product page. Once the product is in
 * the cart the button opens it (the quote form); after a new quantity it saves
 * that first.
 */
export function AddToCart({ slug, name, t }: { slug: string; name: string; t: AddToCartCopy }) {
  const id = useId();
  const saved = useCart().find((l) => l.slug === slug);
  const [draft, setDraft] = useState<Amount | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [message, setMessage] = useState("");

  const amount = draft ?? saved ?? startAmount();
  const inCart = saved !== undefined && saved.quantity === amount.quantity && saved.unit === amount.unit;

  const change = (next: Amount) => {
    setDraft(next);
    setInvalid(false);
    setMessage("");
  };
  const press = (presses: number) => {
    // the second half of a double click on "Add to cart" should not open the form
    if (inCart) return presses > 1 ? undefined : openInquiry();
    if (!(quantityValue(amount.quantity) > 0)) {
      setInvalid(true);
      document.getElementById(id)?.focus();
      return;
    }
    putInCart({ slug, ...amount });
    setDraft(null); // from here on this shows what the cart holds
    setMessage(fill(t.added, { name }));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <AmountField id={id} name={name} value={amount} onChange={change} t={t} errorId={invalid ? `${id}-error` : undefined} />
        <button type="button" aria-haspopup={inCart ? "dialog" : undefined} onClick={(e) => press(e.detail)} className={buttonClass({ variant: inCart ? "outline-dark" : "solid", className: "h-[3.25rem] cursor-pointer whitespace-nowrap max-sm:w-full" })}>
          {inCart ? <Check className="size-[18px]" /> : <Cart className="size-[18px]" />}
          {inCart ? t.view : saved ? t.update : t.add}
        </button>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="mt-3 text-[14px] font-semibold text-red-deep">
          {t.invalid}
        </p>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
