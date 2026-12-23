"use client";

import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { fill } from "@/shared/lib/fill";
import { prefersReducedMotion } from "@/shared/motion/gsap";
import { buttonClass } from "@/shared/ui/Button";
import { ArrowRight, Check, WhatsApp } from "@/shared/ui/icons";
import { emptyCart } from "@/features/cart";
import type { ProductOption } from "../lib/product-options";
import { MAX_LENGTH, SHIPPING, type InquiryField, type Shipping } from "../lib/schema";
import { STEPS, errorsIn, stepOf, type Step } from "../lib/steps";
import { ProductPicker } from "./ProductPicker";
import { useInquiry } from "./useInquiry";

/** What the drawing beside the form shows of it. The products are in the cart. */
export type DeskState = { step: Step; shipping: Shipping; country: string; name: string; filled: boolean; sent: boolean };

type Props = {
  lang: Locale;
  t: Dictionary["inquiry"];
  cart: Dictionary["cart"];
  s: Dictionary["contactPage"]["steps"];
  products: readonly ProductOption[];
  desk: DeskState;
  onDesk: (next: DeskState) => void;
};

const control =
  "w-full scroll-mt-40 rounded-none border-0 border-b border-paper/35 bg-transparent px-0 py-2.5 text-[18px] text-paper outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-paper/55 hover:border-paper/70 focus:border-sun focus:shadow-[0_1px_0_var(--color-sun)] aria-[invalid=true]:border-[#ffb3a8]";

function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <>
      {children}
      {required && (
        <span aria-hidden="true" className="text-sun">
          {" "}*
        </span>
      )}
    </>
  );
}

/**
 * The quote form on the Contact page (ref. ThreeUI, Isometric Motion Grid):
 * hairline fields in three short steps, so each one fits beside the drawing.
 * It is one form; a step only hides the others. Next checks the open step,
 * the last button checks everything and goes back to where something is missing.
 */
export function InquirySteps({ lang, t, cart, s, products, desk, onDesk }: Props) {
  const inquiry = useInquiry({ lang, t, products });
  const { lines, status, fieldId, errorId, errorText, a11y, clearError, validate, showErrors, send, settle } = inquiry;

  const [step, setStep] = useState<Step>(0);
  const last = step === STEPS.length - 1;

  const open = (next: Step) => {
    setStep(next);
    onDesk({ ...desk, step: next });
  };
  const go = (next: Step) => {
    flushSync(() => {
      settle();
      open(next);
    });
    const title = document.getElementById(`${inquiry.base}-step-${next}`)!;
    title.focus({ preventScroll: true });
    // after a long list of products the next step can start above the screen
    const { top } = title.getBoundingClientRect();
    if (top < 100 || top > innerHeight * 0.7) title.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  const reveal = (field: InquiryField) => open(stepOf(field));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (last) {
      if (send(event.currentTarget, reveal)) onDesk({ ...desk, step, sent: true });
      return;
    }
    const result = validate(event.currentTarget);
    const here = result.ok ? {} : errorsIn(step, result.errors);
    if (Object.keys(here).length) showErrors(here);
    else go((step + 1) as Step);
  };

  const change = (event: FormEvent<HTMLFormElement>) => {
    clearError(event);
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const [name, email, country] = [text("name"), text("email"), text("country")];
    onDesk({ step, shipping: text("shipping") as Shipping, country, name, filled: Boolean(name && email && country), sent: false });
  };

  const input = (field: "name" | "company" | "email" | "phone" | "country", rest: InputHTMLAttributes<HTMLInputElement>, className?: string) => (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={fieldId(field)} className="text-[14px] font-bold text-paper/80">
        <Label required={rest.required}>{t.fields[field]}</Label>
      </label>
      <input id={fieldId(field)} name={field} maxLength={MAX_LENGTH[field]} placeholder={t.placeholders[field]} className={control} {...a11y(field)} {...rest} />
      {errorText(field) && (
        <p id={errorId(field)} className="mt-2 text-[14px] font-semibold text-[#ffb3a8]">
          {errorText(field)}
        </p>
      )}
    </div>
  );
  const heading = (n: Step) => (
    <h2 id={`${inquiry.base}-step-${n}`} tabIndex={-1} className="scroll-mt-40 font-display text-[clamp(1.9rem,2.7vw,2.9rem)] leading-[1.05] tracking-[-0.02em] outline-none">
      <span className="sr-only">{fill(s.position, { n: n + 1 })}: </span>
      {s[STEPS[n]].title}
    </h2>
  );

  return (
    <form noValidate onSubmit={submit} onChange={change} className="flex grow flex-col">
      <ol className="grid list-none grid-cols-3 gap-3 text-[14px] font-bold md:gap-5">
        {STEPS.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i as Step)} className="group block w-full cursor-pointer pb-1 text-left text-paper/70 transition-colors duration-200 hover:text-paper aria-[current]:text-paper">
              <span aria-hidden="true" className="mb-3 block h-[3px] overflow-hidden rounded-full bg-paper/20">
                <span className={cn("block h-full origin-left bg-sun transition-transform duration-700 ease-bsl motion-reduce:transition-none", i > step && "scale-x-0")} />
              </span>
              {s[name].name}
            </button>
          </li>
        ))}
      </ol>

      <div className="grow pt-8 lg:pt-7 lg:min-h-[16rem]">
        <div hidden={step !== 0} className="desk-step">
          {heading(0)}
          <div className="mt-4">
            <ProductPicker t={t} cart={cart} chosen={s.chosen} products={products} form={inquiry} />
          </div>
        </div>

        <div hidden={step !== 1} className="desk-step">
          {heading(1)}
          <div className="mt-7 grid gap-7">
            {input("country", { type: "text", autoComplete: "country-name", required: true })}
            <fieldset className="min-w-0">
              <legend className="text-[14px] font-bold text-paper/80">{t.fields.shipping}</legend>
              <div className="mt-2 flex flex-wrap gap-x-7 gap-y-1 font-display text-[clamp(1.35rem,1.75vw,1.9rem)] leading-tight">
                {SHIPPING.map((method, i) => (
                  <label key={method} className="group relative inline-flex cursor-pointer items-center gap-2 rounded-sm py-1 text-paper/80 transition-colors duration-200 hover:text-paper has-checked:text-sun has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-sun">
                    <input id={i === 0 ? fieldId("shipping") : undefined} type="radio" name="shipping" value={method} defaultChecked={method === "unsure"} className="sr-only scroll-mt-40" {...a11y("shipping")} />
                    <Check className="hidden size-[0.7em] group-has-checked:block" />
                    {t.shipping[method]}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col">
              <label htmlFor={fieldId("message")} className="text-[14px] font-bold text-paper/80">
                {t.fields.message}
              </label>
              <textarea id={fieldId("message")} name="message" rows={2} maxLength={MAX_LENGTH.message} placeholder={t.placeholders.message} className={cn(control, "field-sizing-content max-h-64 resize-none leading-normal")} {...a11y("message")} />
            </div>
          </div>
        </div>

        <div hidden={step !== 2} className="desk-step">
          {heading(2)}
          <div className="mt-7 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {input("name", { type: "text", autoComplete: "name", required: true })}
            {input("company", { type: "text", autoComplete: "organization" })}
            {input("email", { type: "email", autoComplete: "email", required: true })}
            {input("phone", { type: "tel", autoComplete: "tel" })}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center lg:mt-6 gap-x-6 gap-y-4">
        <button type="submit" className={last ? buttonClass() : buttonClass({ variant: "outline-light" })}>
          {last && <WhatsApp className="size-[18px]" />}
          {last ? t.submit : s.next}
          {!last && <ArrowRight className="size-4" />}
        </button>
        {step > 0 && (
          <button type="button" onClick={() => go((step - 1) as Step)} className="cursor-pointer py-2 text-[15px] font-bold underline-offset-4 hover:underline">
            {s.back}
          </button>
        )}
        <p className="max-w-[24rem] text-[14px] leading-snug text-paper/75">{last ? t.submitNote : t.requiredNote}</p>
      </div>
      <div role="status" className="mt-4 text-[15px] font-semibold empty:hidden">
        {status.kind === "invalid" && <p className="text-[#ffb3a8]">{t.errorSummary}</p>}
        {status.kind === "sent" && (
          <p className="text-sun">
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
    </form>
  );
}
