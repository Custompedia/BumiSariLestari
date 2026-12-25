import { objectPosition, type Tx } from "@cms/content";
import type { CertificateEntry, FileRef, MarketEntry, PageDoc } from "@cms/pages";
import { PHOTOS, type PhotoKey } from "@/shared/config/photos";
import { libraryPhoto, type ImageSource } from "@/shared/ui/image-source";
import type { Snapshot } from "./types";

/*
 * The texts, photos and settings of the pages, from the CMS where it has them and otherwise as they ship with the
 * site. Each lookup brings its built-in value along, so a page never saved (or a field added after it was published)
 * simply keeps what is in the code.
 */

/** A photo ready for <Img {...photo} />. */
export type Photo = { src: ImageSource; focus?: string };

export type PageContent = {
  /** What the pages changed in the dictionaries, by path. */
  texts: Record<string, Tx>;
  text(key: string, builtIn: Tx): Tx;
  line(key: string, builtIn: string): string;
  flag(key: string, builtIn: boolean): boolean;
  photo(key: PhotoKey): Photo;
  /** Address of an uploaded PDF. */
  file(key: string): string | undefined;
  /** Undefined until the CMS has a list. */
  markets?: MarketEntry[];
  certificates?: CertificateEntry[];
};

export const pdfHref = ({ file }: FileRef) => (file ? `/media/${file}.pdf` : undefined);

const cached = new WeakMap<Snapshot, PageContent>();

/** The content of all pages together: every path and key is used by one page only (cms/pages.ts). */
export function pageContent(snapshot: Snapshot): PageContent {
  const known = cached.get(snapshot);
  if (known) return known;

  const docs = Object.values(snapshot.pages);
  const all = <K extends "text" | "photos" | "lines" | "flags" | "files">(part: K): PageDoc[K] => Object.assign({}, ...docs.map((d) => d[part]));
  const texts = all("text");
  const photos = all("photos");
  const lines = all("lines");
  const flags = all("flags");
  const files = all("files");

  const content: PageContent = {
    texts,
    text: (key, builtIn) => texts[key] ?? builtIn,
    line: (key, builtIn) => lines[key] ?? builtIn,
    flag: (key, builtIn) => flags[key] ?? builtIn,
    photo(key) {
      const { id, focus } = photos[key] ?? { id: "" };
      const meta = snapshot.media[id];
      // the built-in photo also stands in for one whose file is gone, and for one a draft has not chosen yet
      return meta && focus ? { src: libraryPhoto(id, meta), focus: objectPosition(focus) } : PHOTOS[key];
    },
    file: (key) => files[key] && pdfHref(files[key]),
    markets: snapshot.pages.about?.markets,
    certificates: snapshot.pages.certificates?.certificates,
  };
  cached.set(snapshot, content);
  return content;
}
