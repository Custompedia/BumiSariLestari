import type { Locale } from "@/shared/i18n/config";

/** Content written in both site languages. */
export type L10n<T = string> = Record<Locale, T>;

export const pick = <T,>(value: L10n<T>, lang: Locale): T => value[lang];
