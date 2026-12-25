import "server-only";
import { getContent, type Snapshot } from "@/shared/cms";
import { pageContent } from "@/shared/cms/page-content";
import type { Locale } from "./config";
import type en from "./dictionaries/en.json";
import { withTexts } from "./with-texts";

export type Dictionary = typeof en;

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en.json").then((m) => m.default),
  id: () => import("./dictionaries/id.json").then((m) => m.default),
};

/** The texts that ship with the site, for a page that must not wait for the CMS (not found). */
export const getBuiltInDictionary = (locale: Locale) => loaders[locale]();

const merged = new WeakMap<Snapshot, Partial<Record<Locale, Dictionary>>>();

/** The interface texts, with what the CMS changed in them. */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const [builtIn, snapshot] = await Promise.all([getBuiltInDictionary(locale), getContent()]);
  const { texts } = pageContent(snapshot);
  if (!Object.keys(texts).length) return builtIn;
  const known = merged.get(snapshot) ?? {};
  merged.set(snapshot, known);
  return (known[locale] ??= withTexts(builtIn, texts, locale));
}
