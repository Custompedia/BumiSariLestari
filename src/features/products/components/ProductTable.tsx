import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { CardLink } from "@/shared/ui/CardLink";
import { ArrowUpRight } from "@/shared/ui/icons";
import { rangeText } from "../lib/queries";
import type { Product } from "../types";

type Props = { products: readonly Product[]; caption: string; lang: Locale; t: Pick<Dictionary, "productsPage"> };

const cell = "border-b border-current/25 py-5 pr-5 align-middle text-[16px]";

/** Products without a photo yet, as a table; every row leads to its product page. Phones keep the name and the box. */
export function ProductTable({ products, caption, lang, t }: Props) {
  const s = t.productsPage.table;
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-[14px]">
          {[s.product, s.box, s.storage, s.shelfLife].map((label, i) => (
            <th key={label} scope="col" className={`border-b border-current/25 pb-3 pr-5 font-semibold ${i > 1 ? "max-lg:hidden" : ""}`}>
              {label}
            </th>
          ))}
          <td className="border-b border-current/25" />
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.slug} className="group relative">
            <th scope="row" className={`${cell} font-normal`}>
              <CardLink href={`/${lang}/products/${p.slug}`} className="block font-display text-[clamp(1.5rem,2.5vw,2.75rem)] leading-tight tracking-[-0.02em] transition-transform duration-500 ease-out after:absolute after:inset-0 group-hover:translate-x-2 motion-reduce:transform-none">
                {pick(p.name, lang)}
              </CardLink>
            </th>
            <td className={cell}>{p.packing[0] && pick(p.packing[0].label, lang)}</td>
            <td className={`${cell} max-lg:hidden`}>{`${rangeText(p.storageC, lang)}°C`}</td>
            <td className={`${cell} max-lg:hidden`}>{fill(s.days, { count: p.shelfLifeDays })}</td>
            <td className="w-10 border-b border-current/25 text-right">
              <ArrowUpRight className="ml-auto size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
