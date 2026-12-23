"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { buttonClass } from "@/shared/ui/Button";
import { Check, WhatsApp } from "@/shared/ui/icons";
import { emptyCart } from "@/features/cart";
import type { ProductOption } from "../lib/product-options";
import { MAX_LENGTH, SHIPPING } from "../lib/schema";
import { CartSection } from "./CartSection";
import { useInquiry } from "./useInquiry";

type Props = {
  lang: Locale;
  t: Dictionary["inquiry"];
  products: readonly ProductOption[];
  cart: Dictionary["cart"];
};

const control =
  "w-full scroll-mt-32 rounded-[4px] border border-forest/25 bg-white px-4 py-3 text-[16px] text-ink placeholder:text-muted transition-colors hover:border-forest/50 focus:border-forest aria-[invalid=true]:border-red-deep";

const chip =
  "group relative inline-flex gap-2 px-4 py-2.5 text-[14px] font-bold cursor-pointer items-center rounded-full border border-forest/40 text-forest transition-colors hover:border-forest has-checked:border-forest has-checked:bg-forest has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest";

function Field({ id, label, required, error, className, children }: { id: string; label: string; required?: boolean; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[14px] font-bold text-forest">
        {label}
        {required && (
          <span aria-hidden="true" className="text-red-deep">
            {" "}*
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[14px] font-semibold text-red-deep">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceGroup({ legend, required, requiredLabel, errorId, error, className, children }: { legend: string; required?: boolean; requiredLabel: string; errorId: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="text-[14px] font-bold text-forest">
        {legend}
        {required && (
          <>
            <span aria-hidden="true" className="text-red-deep">
              {" "}*
            </span>
            <span className="sr-only"> ({requiredLabel})</span>
          </>
        )}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {error && (
        <p id={errorId} className="mt-2 text-[14px] font-semibold text-red-deep">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Request a Quote form (spec §7) in the window on every page; the send button stays in sight while it scrolls. The Contact page has the same form in steps (InquirySteps). */
export function InquiryForm({ lang, t, cart, products }: Props) {
  const { base, lines, status, fieldId, errorId, errorText, a11y, clear, clearError, send } = useInquiry({ lang, t, products });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send(e.currentTarget);
      }}
      onChange={clearError}
      className="grid gap-x-5 gap-y-6 sm:grid-cols-2"
    >
      {/* stays on top as a bar, so nothing scrolls under the close button */}
      <p className="sticky top-0 z-[1] -mx-5 flex min-h-[4.75rem] items-center bg-paper pl-5 pr-20 text-[14px] text-muted sm:col-span-2 md:-mx-10 md:min-h-[5.25rem] md:pl-10">{t.requiredNote}</p>

      <CartSection id={base} t={t} cart={cart} products={products} lines={lines} error={errorText} fieldId={fieldId} a11y={a11y} clear={clear} className="sm:col-span-2" />

      <Field id={fieldId("name")} label={t.fields.name} required error={errorText("name")}>
        <input id={fieldId("name")} name="name" type="text" autoComplete="name" required maxLength={MAX_LENGTH.name} placeholder={t.placeholders.name} className={control} {...a11y("name")} />
      </Field>
      <Field id={fieldId("company")} label={t.fields.company} error={errorText("company")}>
        <input id={fieldId("company")} name="company" type="text" autoComplete="organization" maxLength={MAX_LENGTH.company} placeholder={t.placeholders.company} className={control} {...a11y("company")} />
      </Field>
      <Field id={fieldId("email")} label={t.fields.email} required error={errorText("email")}>
        <input id={fieldId("email")} name="email" type="email" autoComplete="email" required maxLength={MAX_LENGTH.email} placeholder={t.placeholders.email} className={control} {...a11y("email")} />
      </Field>
      <Field id={fieldId("phone")} label={t.fields.phone} error={errorText("phone")}>
        <input id={fieldId("phone")} name="phone" type="tel" autoComplete="tel" maxLength={MAX_LENGTH.phone} placeholder={t.placeholders.phone} className={control} {...a11y("phone")} />
      </Field>

      <Field id={fieldId("country")} label={t.fields.country} required error={errorText("country")} className="sm:col-span-2">
        <input id={fieldId("country")} name="country" type="text" autoComplete="country-name" required maxLength={MAX_LENGTH.country} placeholder={t.placeholders.country} className={control} {...a11y("country")} />
      </Field>

      <ChoiceGroup legend={t.fields.shipping} requiredLabel={t.required} errorId={errorId("shipping")} error={errorText("shipping")} className="sm:col-span-2">
        {SHIPPING.map((method, i) => (
          <label key={method} className={chip}>
            <input id={i === 0 ? fieldId("shipping") : undefined} type="radio" name="shipping" value={method} defaultChecked={method === "unsure"} className="sr-only scroll-mt-32" {...a11y("shipping")} />
            <Check className="hidden size-4 group-has-checked:block" />
            {t.shipping[method]}
          </label>
        ))}
      </ChoiceGroup>

      <Field id={fieldId("message")} label={t.fields.message} error={errorText("message")} className="sm:col-span-2">
        <textarea id={fieldId("message")} name="message" rows={3} maxLength={MAX_LENGTH.message} placeholder={t.placeholders.message} className={control} {...a11y("message")} />
      </Field>

      {/* phones: above the bar, which has to stay low */}
      <p className="text-[14px] text-muted sm:hidden">{t.submitNote}</p>

      <div className="sticky bottom-0 -mx-5 grid gap-3 border-t border-forest/15 bg-paper px-5 pb-5 pt-4 sm:col-span-2 md:-mx-10 md:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <button type="submit" className={buttonClass({ className: "shrink-0 whitespace-nowrap max-sm:w-full sm:w-fit" })}>
            <WhatsApp className="size-[18px]" />
            {t.submit}
          </button>
          <p className="max-w-[26rem] text-[14px] text-muted max-sm:hidden">{t.submitNote}</p>
        </div>
        <div role="status" className="text-[15px] font-semibold empty:hidden">
          {status.kind === "invalid" && <p className="text-red-deep">{t.errorSummary}</p>}
          {status.kind === "sent" && (
            <p className="text-forest">
              {t.success}{" "}
              <a href={status.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {t.successLink}
              </a>
              {lines.length > 0 && (
                <>
                  {" · "}
                  <button type="button" onClick={emptyCart} className="cursor-pointer underline underline-offset-4">
                    {cart.clear}
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
