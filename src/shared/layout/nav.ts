import { hasLocale } from "@/shared/i18n/config";

/** Main menu, in order (spec §5). `key` is the label in dictionary `nav`, `href` the path after the locale. */
export const NAV_ITEMS = [
  { key: "about", href: "about" },
  { key: "products", href: "products" },
  { key: "news", href: "news" },
  { key: "contact", href: "contact" },
] as const;

/** The loader plays from path `from` to path `to` (Loader.tsx): to home, to another menu page, or to any page in the other language. */
export function playsLoader(from: string, to: string) {
  const [, lang, page, ...rest] = to.split("/");
  if (!hasLocale(lang) || to === from) return false;
  if (from.split("/")[1] !== lang) return true;
  return rest.length === 0 && (!page || NAV_ITEMS.some((item) => item.href === page));
}

/** Hash that opens the quote form (/en#inquiry), and the prefix of its ids (features/inquiry). */
export const INQUIRY_ID = "inquiry";
