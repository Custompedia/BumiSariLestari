import type { NewsBlock, NewsSection, NewsText } from "../types";
import type { Summary, Variant } from "./artikel-flow";

/** The parts of a published article this site shows (PublishedArticleV2 in the contract). */
type Span = { start: number; end: number; anchoredPhrase: string } & ({ kind: "LINK"; href: string; nofollow?: boolean } | { kind: "CITATION" });
type Prose = { text: string; spans?: Span[] };
type Block =
  | ({ kind: "PARAGRAPH" } & Prose)
  | { kind: "LIST"; ordered: boolean; items: Prose[] }
  | { kind: "TABLE"; caption: string; header: string[]; rows: string[][] }
  | { kind: "QUOTE"; text: string; speakerName?: string; speakerRole?: string }
  | ({ kind: "CALLOUT"; tone: "NOTE" | "TIP" | "WARNING" } & Prose)
  | { kind: "IMAGE"; slotId: string }
  | { kind: "CTA"; label: string; href: string; nofollow?: boolean };
type Person = { displayName: string; jobTitle?: string };

export type PublishedArticle = Summary & {
  metaTitle: string;
  metaDescription: string;
  directAnswer: string;
  alternates: { locale: string; url: string }[];
  sections: { anchorId: string; heading: string; headingLevel: 2 | 3; blocks: Block[] }[];
  images: { slotId: string; alt: string; caption: string; variants: Variant[] }[];
  sources: { url: string; title: string; publisher: string }[];
  author?: Person;
  reviewer?: Person;
  aiUseNote?: { text: string; policyUrl?: string };
  jsonLd?: unknown;
};

/** "/en/news/slug" for a full address or a path. */
export const pathOf = (url: string) => new URL(url, "https://site.invalid").pathname.replace(/(.)\/$/, "$1");

/** Links from outside only as web, mail, phone or on-site addresses; anything else stays plain text. */
export const safeHref = (href: string) => (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) ? href : undefined);

/** Splits a text at its links. Spans count UTF-16 units, as JavaScript strings do; one that does not match its phrase is left out. */
export function toText({ text, spans = [] }: Prose): NewsText[] {
  const out: NewsText[] = [];
  let at = 0;
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    if (span.kind !== "LINK" || span.start < at || text.slice(span.start, span.end) !== span.anchoredPhrase) continue;
    if (span.start > at) out.push({ text: text.slice(at, span.start) });
    out.push({ text: span.anchoredPhrase, href: safeHref(span.href), nofollow: span.nofollow });
    at = span.end;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

function toBlock(block: Block, images: PublishedArticle["images"]): NewsBlock | null {
  switch (block.kind) {
    case "PARAGRAPH":
      return { kind: "paragraph", text: toText(block) };
    case "LIST":
      return { kind: "list", ordered: block.ordered, items: block.items.map(toText) };
    case "TABLE":
      return { kind: "table", caption: block.caption, header: block.header, rows: block.rows };
    case "QUOTE":
      return { kind: "quote", text: block.text, by: [block.speakerName, block.speakerRole].filter(Boolean).join(", ") || undefined };
    case "CALLOUT":
      return { kind: "callout", tone: block.tone, text: toText(block) };
    case "CTA": {
      const href = safeHref(block.href);
      return href ? { kind: "cta", label: block.label, href, nofollow: block.nofollow } : null;
    }
    case "IMAGE": {
      const image = images.find((i) => i.slotId === block.slotId);
      const webp = (image?.variants ?? []).filter((v) => v.format === "webp").sort((a, b) => a.width - b.width);
      const main = webp.at(-1) ?? image?.variants[0];
      if (!image || !main) return null;
      const same = webp.filter((v) => Math.abs(v.width / v.height - main.width / main.height) < 0.01);
      return { kind: "image", src: main.url, srcSet: same.length > 1 ? same.map((v) => `${v.url} ${v.width}w`).join(", ") : undefined, width: main.width, height: main.height, alt: image.alt, caption: image.caption || undefined };
    }
    default: // a kind added to the contract later
      return null;
  }
}

/** The article body as data for ArticleBody.tsx. The ready-made `html` of the API is never used. */
export const toSections = ({ sections, images }: Pick<PublishedArticle, "sections" | "images">): NewsSection[] =>
  sections.map((s) => ({
    id: s.anchorId,
    heading: s.heading || undefined,
    level: s.headingLevel,
    blocks: s.blocks.map((b) => toBlock(b, images)).filter((b) => b !== null),
  }));
