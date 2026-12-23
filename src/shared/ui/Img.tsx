import type { ImgHTMLAttributes } from "react";
import manifest from "./image-manifest.json";

type Entry = { w: number; h: number; v: number[] };
const MANIFEST: Record<string, Entry> = manifest;

const variant = (src: string, w: number) => src.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);

/** Widest variant used for plain `src` (browsers without srcset support). */
const SRC_MAX = 1600;

/**
 * `src` and `srcset` for a photo with variants from `npm run images`. Only the
 * WebP variants are listed, never the original (a 3000px JPEG is megabytes).
 * Photos missing from the manifest are served as given.
 */
function sourcesFor(src: string) {
  const m = MANIFEST[src];
  if (!m?.v.length) return { src, srcSet: undefined };
  const widths = [...m.v].sort((a, b) => a - b);
  const fallback = [...widths].reverse().find((w) => w <= SRC_MAX) ?? widths[0];
  return { src: variant(src, fallback), srcSet: widths.map((w) => `${variant(src, w)} ${w}w`).join(", ") };
}

/** Address of the smallest variant, for a thumbnail in a client component (which then needs no manifest). */
export function thumbSrc(src: string) {
  const widths = MANIFEST[src]?.v ?? [];
  return widths.length ? variant(src, Math.min(...widths)) : src;
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  /** How wide the image renders, e.g. "(min-width: 1024px) 50vw, 100vw". Defaults to full width. */
  sizes?: string;
};

/**
 * Plain <img> with responsive WebP `srcset` from pre-built static variants. Lazy
 * and async by default; pass loading="eager" + fetchPriority="high" above the fold.
 */
export function Img({ src, sizes = "100vw", alt = "", loading = "lazy", decoding = "async", ...rest }: Props) {
  const { src: best, srcSet } = sourcesFor(src);
  // No width/height attributes: slots are sized by CSS (aspect-ratio or size-full), and a height attribute would override aspect-ratio.
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static responsive variants, see scripts/image-variants.mjs
    <img
      src={best}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding={decoding}
      {...rest}
    />
  );
}
