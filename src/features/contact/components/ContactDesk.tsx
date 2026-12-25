"use client";

import { useState, type ReactNode } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import type { DeskState, ProductOption } from "@/features/inquiry";
// not from the feature's index: that one also has the parts that only run on the server
import { InquirySteps } from "@/features/inquiry/components/InquirySteps";
import { DispatchScene, type Cutout } from "./DispatchScene";

type Props = {
  lang: Locale;
  t: Pick<Dictionary, "inquiry" | "cart" | "contactPage">;
  products: readonly ProductOption[];
  cutouts: readonly Cutout[];
  flagship: readonly Cutout[];
  /** Title above the form. */
  children: ReactNode;
};

/** The form and the drawing that follows it. The drawing stays in view while a long list of products scrolls. */
export function ContactDesk({ lang, t, products, cutouts, flagship, children }: Props) {
  const [desk, setDesk] = useState<DeskState>({ step: 0, shipping: "unsure", country: "", name: "", filled: false, sent: false });
  return (
    <div className="grid grow lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <div className="lg:border-r lg:border-paper/25 lg:pr-12 lg:pt-6 xl:pr-20">{children}</div>
      <div data-intro className="desk-form flex min-w-0 flex-col pb-10 pt-8 max-lg:order-last lg:border-r lg:border-paper/25 lg:pb-8 lg:pr-12 lg:pt-7 xl:pr-20">
        <InquirySteps lang={lang} t={t.inquiry} cart={t.cart} s={t.contactPage.steps} products={products} desk={desk} onDesk={setDesk} />
      </div>
      <div data-intro className="desk-scene relative max-lg:-mx-5 max-lg:h-[min(78vw,40svh)] max-lg:px-5 max-lg:pt-4 max-md:mt-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pl-8 xl:pl-12">
        <div className="size-full lg:sticky lg:top-20 lg:h-[clamp(26rem,calc(100svh-12rem),48rem)] lg:py-4">
          <DispatchScene desk={desk} cutouts={cutouts} flagship={flagship} s={t.contactPage} />
        </div>
      </div>
    </div>
  );
}
