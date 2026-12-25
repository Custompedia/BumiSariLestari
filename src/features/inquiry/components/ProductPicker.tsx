"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { Check, Close } from "@/shared/ui/icons";
import { AmountField, putInCart, removeFromCart, startAmount } from "@/features/cart";
import { groupProducts } from "../lib/group-products";
import type { ProductOption } from "../lib/product-options";
import type { useInquiry } from "./useInquiry";

type Props = {
  t: Dictionary["inquiry"];
  cart: Dictionary["cart"];
  /** Heading above the chosen products. */
  chosen: string;
  products: readonly ProductOption[];
  form: Pick<ReturnType<typeof useInquiry>, "base" | "lines" | "errorText" | "errorId" | "fieldId" | "a11y" | "clear">;
};

/** First step on Contact: product names to switch on and off, one category at a time, then an amount for each one chosen. */
export function ProductPicker({ t, cart, chosen, products, form }: Props) {
  const { base, lines, errorText, errorId, fieldId, a11y, clear } = form;
  const groups = groupProducts(products);
  const [group, setGroup] = useState(groups[0]?.[0]);
  const shown = groups.find(([name]) => name === group)?.[1] ?? [];
  const names = new Map(products.map((p) => [p.slug, p.name]));
  const copy = { quantity: t.fields.quantity, unit: t.fields.unit, less: cart.less, more: cart.more, units: t.units };
  const message = errorText("products");

  const remove = (slug: string) => {
    // the button that was pressed is gone: put the focus back at the names
    flushSync(() => removeFromCart(slug));
    document.getElementById(fieldId("products"))?.focus({ preventScroll: true });
  };

  return (
    <>
      <div role="group" aria-label={t.fields.products} className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-bold">
        {groups.map(([name, items]) => {
          const count = items.filter((p) => lines.some((l) => l.slug === p.slug)).length;
          return (
            <button key={name} type="button" aria-pressed={name === group} onClick={() => setGroup(name)} className="cursor-pointer border-b-2 border-transparent py-2 text-paper/70 transition-colors duration-200 hover:text-paper aria-pressed:border-sun aria-pressed:text-paper">
              {name}
              {count > 0 && <span className="ml-1.5 tabular-nums text-sun">{count}</span>}
            </button>
          );
        })}
      </div>
      <fieldset key={group} className="desk-names mt-4 min-w-0">
        <legend className="sr-only">{group}</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1 font-display text-[clamp(1.35rem,1.75vw,1.9rem)] leading-tight tracking-[-0.01em]">
          {shown.map((p, i) => (
            <label key={p.slug} className="group relative inline-flex cursor-pointer items-center gap-2 rounded-sm py-1 text-paper/80 transition-colors duration-200 hover:text-paper has-checked:text-sun has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-sun">
              <input
                id={i === 0 ? fieldId("products") : undefined}
                type="checkbox"
                name="products"
                value={p.slug}
                checked={lines.some((l) => l.slug === p.slug)}
                onChange={(e) => (e.target.checked ? putInCart({ slug: p.slug, ...startAmount() }) : removeFromCart(p.slug))}
                className="sr-only scroll-mt-40"
                {...a11y("products")}
              />
              <Check className="hidden size-[0.7em] group-has-checked:block" />
              {p.name}
            </label>
          ))}
        </div>
      </fieldset>
      {message && (
        <p id={errorId("products")} className="mt-3 text-[14px] font-semibold text-[#ffb3a8]">
          {message}
        </p>
      )}
      {lines.length > 0 && (
        <section aria-labelledby={`${base}-chosen`} className="mt-7">
          <h3 id={`${base}-chosen`} className="text-[14px] font-bold text-paper/80">
            {chosen}
          </h3>
          <ul className="mt-2 list-none border-t border-paper/25">
            {lines.map((line) => {
              const name = names.get(line.slug);
              if (!name) return null;
              const field = `quantity:${line.slug}` as const;
              const problem = errorText(field);
              return (
                <li key={line.slug} className="desk-line border-b border-paper/25 py-2.5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                    <span className="font-display text-[20px] leading-tight">{name}</span>
                    <button type="button" aria-label={fill(cart.remove, { name })} onClick={() => remove(line.slug)} className="grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-paper hover:text-forest sm:order-last">
                      <Close className="size-4" />
                    </button>
                    <div className="max-sm:col-span-2">
                      <AmountField
                        tone="dark"
                        id={fieldId(field)}
                        name={name}
                        value={line}
                        onChange={(amount) => {
                          putInCart({ slug: line.slug, ...amount });
                          clear(field);
                        }}
                        t={copy}
                        errorId={problem && errorId(field)}
                      />
                    </div>
                  </div>
                  {problem && (
                    <p id={errorId(field)} className="mt-2 text-[14px] font-semibold text-[#ffb3a8]">
                      {problem}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
