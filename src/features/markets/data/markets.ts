import { countryOf } from "@cms/countries";
import type { MarketEntry } from "@cms/pages";
import type { PageContent } from "@/shared/cms";
import type { L10n } from "@/shared/lib/localized";

export type Market = {
  code: string;
  name: L10n;
  status: "active" | "target";
  lonLat: readonly [number, number];
  /** Side of the pin its name is on, where the map is empty. */
  side: "left" | "right";
  placeholder: boolean;
};

/** Where shipments start (pin + route origin on the map). */
export const ORIGIN = { name: { en: "Central Java", id: "Jawa Tengah" }, lonLat: [110.42, -7.0] as const };

/** Asia first, the Gulf and Europe later (client, 2026-12-30). Singapore is confirmed (docs/BSL.pdf p.5). Target markets are placeholders (spec §11 item 8). Names and pins: cms/countries.ts. */
export const MARKETS: readonly MarketEntry[] = [
  { code: "SG", status: "active", side: "left" },
  { code: "HK", status: "target", side: "left" },
  { code: "TW", status: "target", side: "right" },
  { code: "MY", status: "target", side: "right" },
  { code: "JP", status: "target", side: "right" },
  { code: "KR", status: "target", side: "left" },
  { code: "CN", status: "target", side: "left" },
  { code: "TH", status: "target", side: "left" },
  { code: "VN", status: "target", side: "right" },
];
export const TARGETS_PLACEHOLDER = true;

export function marketsOf(c: PageContent): Market[] {
  const placeholder = c.flag("markets.unconfirmed", TARGETS_PLACEHOLDER);
  return (c.markets ?? MARKETS).flatMap(({ code, status, side }) => {
    const country = countryOf(code);
    return country ? [{ code, name: country.name, status, lonLat: country.at, side, placeholder: placeholder && status === "target" }] : [];
  });
}
