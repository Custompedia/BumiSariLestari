import type { PageContent } from "@/shared/cms";

/** Founding year (spec §11 item 6). `value` is printed as is, so the placeholder can never pass for a real year. */
export const FOUNDED = { value: "20XX", placeholder: true };

export const foundedOf = (c: PageContent): typeof FOUNDED => ({ value: c.line("founded.value", FOUNDED.value), placeholder: c.flag("founded.unconfirmed", FOUNDED.placeholder) });
