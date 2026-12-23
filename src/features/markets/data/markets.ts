import type { L10n } from "@/shared/lib/localized";

export type Market = {
  code: string;
  name: L10n;
  status: "active" | "target";
  lonLat: readonly [number, number];
  /** Side of the pin its name is on, where the map is empty. */
  side: "left" | "right";
  placeholder?: boolean;
};

/** Where shipments start (pin + route origin on the map). */
export const ORIGIN = { name: { en: "Central Java", id: "Jawa Tengah" }, lonLat: [110.42, -7.0] as const };

/** Singapore is confirmed (docs/BSL.pdf p.5). Target markets are placeholders (spec §11 item 8). Malaysia's pin is on Kota Kinabalu, clear of Singapore's. */
export const MARKETS: readonly Market[] = [
  { code: "SG", name: { en: "Singapore", id: "Singapura" }, status: "active", lonLat: [103.82, 1.35], side: "left" },
  { code: "MY", name: { en: "Malaysia", id: "Malaysia" }, status: "target", lonLat: [116.07, 5.98], side: "right", placeholder: true },
  { code: "HK", name: { en: "Hong Kong", id: "Hong Kong" }, status: "target", lonLat: [114.17, 22.32], side: "right", placeholder: true },
  { code: "JP", name: { en: "Japan", id: "Jepang" }, status: "target", lonLat: [139.69, 35.69], side: "right", placeholder: true },
  { code: "AE", name: { en: "United Arab Emirates", id: "Uni Emirat Arab" }, status: "target", lonLat: [55.27, 25.2], side: "left", placeholder: true },
  { code: "NL", name: { en: "Netherlands", id: "Belanda" }, status: "target", lonLat: [4.9, 52.37], side: "right", placeholder: true },
];
