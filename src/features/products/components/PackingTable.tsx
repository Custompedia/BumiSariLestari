import type { ReactNode } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { Placeholder } from "@/shared/ui/Placeholder";
import { rangeText } from "../lib/queries";
import type { Product } from "../types";

type Props = { product: Product; lang: Locale; t: Pick<Dictionary, "productDetail" | "placeholder"> };

/** Weights per box as a table; phones get the same as a list of labels and values. */
export function PackingTable({ product: p, lang, t }: Props) {
  const { columns, packingCaption } = t.productDetail;
  const caption = fill(packingCaption, { name: pick(p.name, lang) });
  const units = p.packing.some((k) => k.unitsPerBox);
  const rows = p.packing.map((k) => {
    const cells: { label: string; value: ReactNode }[] = [
      { label: columns.net, value: `${rangeText(k.netWeightKg, lang)} kg` },
      { label: columns.gross, value: k.grossWeightKg === undefined ? <Placeholder label={t.placeholder.label} /> : `${rangeText([k.grossWeightKg, k.grossWeightKg], lang)} kg` },
    ];
    if (units) cells.push({ label: columns.units, value: k.unitsPerBox ? pick(k.unitsPerBox, lang) : "–" });
    return { name: pick(k.label, lang), cells };
  });
  return (
    <>
      <table className="w-full border-collapse text-left text-[17px] max-sm:hidden">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-[14px] text-muted">
            {[columns.packing, ...rows[0].cells.map((c) => c.label)].map((label) => (
              <th key={label} scope="col" className="border-b border-forest/25 pb-3 pr-4 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row" className="border-b border-forest/25 py-5 pr-4 font-bold text-forest">
                {row.name}
              </th>
              {row.cells.map((c) => (
                <td key={c.label} className="border-b border-forest/25 py-5 pr-4">
                  {c.value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul aria-label={caption} className="grid list-none gap-6 sm:hidden">
        {rows.map((row) => (
          <li key={row.name}>
            <p className="font-bold text-forest">{row.name}</p>
            <dl className="mt-2">
              {row.cells.map((c) => (
                <div key={c.label} className="flex items-center justify-between gap-4 border-t border-forest/20 py-3">
                  <dt className="text-muted">{c.label}</dt>
                  <dd>{c.value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
