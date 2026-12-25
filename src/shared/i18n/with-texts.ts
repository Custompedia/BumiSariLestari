import type { Tx } from "@cms/content";
import type { Locale } from "./config";

/**
 * A dictionary with the CMS's texts in it, by path ("home.land.title"). Only a text that is already there is replaced:
 * a path the dictionary does not know belongs to the site's data (features/…/data), or to an older release.
 */
export function withTexts<T extends object>(dictionary: T, texts: Record<string, Tx>, lang: Locale): T {
  const copy = structuredClone(dictionary);
  for (const [path, text] of Object.entries(texts)) {
    const keys = path.split(".");
    const last = keys.pop()!;
    const parent = keys.reduce<unknown>((at, key) => (at && typeof at === "object" ? (at as Record<string, unknown>)[key] : undefined), copy) as Record<string, unknown> | undefined;
    if (typeof parent?.[last] === "string") parent[last] = text[lang];
  }
  return copy;
}
