/** Largest number accepted (quantities, counters). */
export const MAX_NUMBER = 1e9;

export type ParsedNumber = { value: number; decimals: number };

const ESCAPED = { ".": "\\.", ",": "," } as const;
const grouped = (sep: "." | ",") => new RegExp(`^\\d{1,3}(?:${ESCAPED[sep]}\\d{3})+$`);

/**
 * Reads a number typed in English or Indonesian style. Accepts plain digits, one
 * decimal separator ("." or ",") followed by 1-2 digits, and grouping separators
 * in valid 3-digit groups ("10,000", "1.000,5"). A lone separator followed by
 * exactly 3 digits ("1.000") is a thousands separator. Anything else, a value
 * of 0 aside, returns null, as does anything above MAX_NUMBER.
 */
export function parseNumber(text: string): ParsedNumber | null {
  if (!/^\d[\d.,]*$/.test(text)) return null;
  const done = (digits: string, decimals = 0): ParsedNumber | null => {
    const value = Number(digits);
    return Number.isFinite(value) && value <= MAX_NUMBER ? { value, decimals } : null;
  };
  if (/^\d+$/.test(text)) return done(text);

  const dots = text.split(".").length - 1;
  const commas = text.split(",").length - 1;
  const decimalAt = (sep: "." | ",") => {
    const [whole, frac, ...extra] = text.split(sep);
    return { whole, frac, ok: extra.length === 0 && /^\d{1,2}$/.test(frac) };
  };

  if (dots && commas) {
    // The last separator is the decimal one; the other must group the whole part.
    const decimal = text.lastIndexOf(".") > text.lastIndexOf(",") ? "." : ",";
    const group = decimal === "." ? "," : ".";
    const { whole, frac, ok } = decimalAt(decimal);
    return ok && grouped(group).test(whole) ? done(whole.split(group).join("") + "." + frac, frac.length) : null;
  }

  const sep = dots ? "." : ",";
  if (grouped(sep).test(text)) return done(text.split(sep).join(""));
  const { whole, frac, ok } = decimalAt(sep);
  return ok && whole.length > 0 ? done(`${whole}.${frac}`, frac.length) : null;
}
