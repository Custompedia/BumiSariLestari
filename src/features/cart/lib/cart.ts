import { parseNumber } from "@/shared/lib/parse-number";

/** What a quantity can be counted in. A container can hold one product or be shared by several lines. */
export const UNITS = ["ton", "kg", "box", "container20", "container40"] as const;
export type Unit = (typeof UNITS)[number];

/** The quantity as typed ("2,5"), so a half-finished number is not rewritten under the cursor. */
export type Amount = { quantity: string; unit: Unit };
export type CartLine = Amount & { slug: string };

/** Quantity a unit starts with, and how much the plus and minus buttons move it. */
const COUNT: Record<Unit, { start: number; step: number }> = {
  ton: { start: 1, step: 0.5 },
  kg: { start: 500, step: 100 },
  box: { start: 50, step: 10 },
  container20: { start: 1, step: 1 },
  container40: { start: 1, step: 1 },
};

export const MAX_QUANTITY_LENGTH = 12;

export const startAmount = (unit: Unit = "ton"): Amount => ({ quantity: String(COUNT[unit].start), unit });

/** The typed quantity as a number; 0 when it is empty or not a number. */
export const quantityValue = (quantity: string) => parseNumber(quantity.trim())?.value ?? 0;

/** One press on plus or minus. It never goes to zero: removing a product has its own button. */
export function stepAmount({ quantity, unit }: Amount, direction: 1 | -1): Amount {
  const { start, step } = COUNT[unit];
  const value = quantityValue(quantity);
  if (!(value > 0)) return { quantity: String(start), unit };
  const next = Math.round((value + direction * step) * 100) / 100;
  return { quantity: next > 0 ? String(next) : quantity, unit };
}

/** Another unit keeps the number that was typed, but not an untouched starting number: 1 ton does not become 1 kg. */
export const changeUnit = ({ quantity, unit }: Amount, next: Unit): Amount =>
  quantity.trim() === "" || quantity === startAmount(unit).quantity ? startAmount(next) : { quantity, unit: next };

/** Adds a product at the end, or changes the amount of one that is already there. */
export const setLine = (lines: readonly CartLine[], line: CartLine): readonly CartLine[] =>
  lines.some((l) => l.slug === line.slug) ? lines.map((l) => (l.slug === line.slug ? line : l)) : [...lines, line];

/** Reads a saved cart; anything that does not look like one of our lines is dropped. */
export function parseCart(saved: string | null): readonly CartLine[] {
  try {
    const data: unknown = JSON.parse(saved ?? "[]");
    if (!Array.isArray(data)) return [];
    let lines: readonly CartLine[] = [];
    for (const l of data as Partial<CartLine>[]) {
      if (typeof l?.slug !== "string" || typeof l.quantity !== "string" || !UNITS.includes(l.unit as Unit)) continue;
      lines = setLine(lines, { slug: l.slug, quantity: l.quantity.slice(0, MAX_QUANTITY_LENGTH), unit: l.unit as Unit });
    }
    return lines;
  } catch {
    return [];
  }
}
