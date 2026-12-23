"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Sprout } from "@/shared/layout/Sprout";
import { cn } from "@/shared/lib/cn";
import { fill } from "@/shared/lib/fill";
import { Check, Close, Plus } from "@/shared/ui/icons";
import { AmountField, putInCart, removeFromCart, startAmount, type CartLine } from "@/features/cart";
import { groupProducts } from "../lib/group-products";
import type { ProductOption } from "../lib/product-options";
import type { InquiryField } from "../lib/schema";

type Props = {
  id: string;
  t: Dictionary["inquiry"];
  cart: Dictionary["cart"];
  products: readonly ProductOption[];
  lines: readonly CartLine[];
  error: (field: InquiryField) => string | undefined;
  fieldId: (field: InquiryField) => string;
  a11y: (field: InquiryField) => { "aria-invalid"?: boolean; "aria-describedby"?: string };
  /** Clears the error of a field that was just changed. */
  clear: (field: InquiryField) => void;
  className?: string;
};

const chip =
  "group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-forest/40 px-3 py-2 text-[14px] font-semibold text-forest transition-colors hover:border-forest has-checked:border-forest has-checked:bg-forest has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest";
const errorClass = "text-[14px] font-semibold text-red-deep";

/**
 * The cart at the top of the quote form: every product with its own quantity,
 * and all products as chips to add or drop some. With an empty cart the chips
 * are what the visitor sees first.
 */
export function CartSection({ id, t, cart, products, lines, error, fieldId, a11y, clear, className }: Props) {
  const [choosing, setChoosing] = useState(false);
  const empty = lines.length === 0;
  const open = choosing || empty;
  const byslug = new Map(products.map((p) => [p.slug, p]));
  const amountCopy = { quantity: t.fields.quantity, unit: t.fields.unit, less: cart.less, more: cart.more, units: t.units };
  const productsError = error("products");

  const remove = (slug: string) => {
    // the button that was pressed is gone: put the focus back at the title of the cart
    flushSync(() => removeFromCart(slug));
    document.getElementById(`${id}-cart`)?.focus({ preventScroll: true });
  };

  return (
    <section aria-labelledby={`${id}-cart`} className={cn("min-w-0", className)}>
      <h3 id={`${id}-cart`} tabIndex={-1} className="font-display text-[26px] leading-tight tracking-[-0.01em] text-forest outline-none">
        {cart.title}
        <span aria-hidden="true" className="text-red-deep">
          {" "}*
        </span>
        <span className="sr-only"> ({t.required})</span>
      </h3>
      {empty ? (
        <p className="mt-2 text-[15px] text-ink">{cart.empty}</p>
      ) : (
        <ul className="mt-3 list-none border-t border-forest/20">
          {lines.map((line) => {
            const product = byslug.get(line.slug);
            if (!product) return null;
            const field = `quantity:${line.slug}` as const;
            const message = error(field);
            return (
              <li key={line.slug} className="border-b border-forest/20 py-4">
                <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 xl:grid-cols-[3.5rem_minmax(0,1fr)_auto_auto]">
                  <span className="grid size-14 place-items-center overflow-hidden rounded-[10px] bg-leaf-soft">
                    {product.thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element -- smallest static variant
                      <img src={product.thumb} alt="" className="size-full object-cover" />
                    ) : (
                      <Sprout className="w-8 text-forest/40" />
                    )}
                  </span>
                  <span className="font-display text-[21px] leading-tight text-forest">{product.name}</span>
                  <button type="button" aria-label={fill(cart.remove, { name: product.name })} onClick={() => remove(line.slug)} className="grid size-11 cursor-pointer place-items-center rounded-full text-forest transition-colors hover:bg-forest hover:text-paper xl:order-last">
                    <Close className="size-[18px]" />
                  </button>
                  <div className="max-xl:col-span-3">
                    <AmountField
                      id={fieldId(field)}
                      name={product.name}
                      value={line}
                      onChange={(amount) => {
                        putInCart({ slug: line.slug, ...amount });
                        clear(field);
                      }}
                      t={amountCopy}
                      errorId={message && `${fieldId(field)}-error`}
                    />
                  </div>
                </div>
                {message && (
                  <p id={`${fieldId(field)}-error`} className={cn(errorClass, "mt-2")}>
                    {message}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!empty && (
        <button type="button" aria-expanded={open} aria-controls={`${id}-choose`} onClick={() => setChoosing(!open)} className="mt-4 inline-flex cursor-pointer items-center gap-2 text-[15px] font-bold text-forest underline-offset-4 hover:underline">
          <Plus className={cn("size-4 transition-transform duration-300", open && "rotate-45")} />
          {open ? cart.done : cart.choose}
        </button>
      )}
      <fieldset id={`${id}-choose`} hidden={!open} className="mt-4 min-w-0">
        <legend className="sr-only">{t.fields.products}</legend>
        {groupProducts(products).map(([group, items]) => (
          <div key={group} role="group" aria-label={group} className="flex w-full flex-wrap gap-2 not-first:mt-3">
            <p aria-hidden="true" className="w-full text-[13px] text-ink/75">
              {group}
            </p>
            {items.map((p) => (
              <label key={p.slug} className={chip}>
                <input
                  id={p === products[0] ? fieldId("products") : undefined}
                  type="checkbox"
                  name="products"
                  value={p.slug}
                  checked={lines.some((l) => l.slug === p.slug)}
                  onChange={(e) => {
                    setChoosing(true); // the list stays open for the next one
                    if (e.target.checked) putInCart({ slug: p.slug, ...startAmount() });
                    else removeFromCart(p.slug);
                  }}
                  className="sr-only scroll-mt-32"
                  {...a11y("products")}
                />
                <Check className="hidden size-3.5 group-has-checked:block" />
                {p.name}
              </label>
            ))}
          </div>
        ))}
      </fieldset>
      {productsError && (
        <p id={`${fieldId("products")}-error`} className={cn(errorClass, "mt-2")}>
          {productsError}
        </p>
      )}
    </section>
  );
}
