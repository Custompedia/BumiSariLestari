import type { ImgHTMLAttributes } from "react";
import manifest from "./image-manifest.json";
import { SRC_MAX, widestUpTo, type ImageSource } from "./image-source";

type Entry = { w: number; h: number; v: number[] };
const MANIFEST: Record<string, Entry> = manifest;

const variant = (src: string, w: number) => src.replace(/\.(webp|jpe?g|png)$/i, `-${w}w.webp`);

/**
 * `src` and `srcset` for a photo with variants from `npm run images`. Only the
 * WebP variants are listed, never the original (a 3000px JPEG is megabytes).
 * Photos missing from the manifest are served as given; photos from the CMS
 * bring their own.
 */
function sourcesFor(src: ImageSource) {
  if (typeof src !== "string") return src;
  const m = MANIFEST[src];
  if (!m?.v.length) return { src, srcSet: undefined };
  const widths = [...m.v].sort((a, b) => a - b);
  return { src: variant(src, widestUpTo(widths, SRC_MAX)), srcSet: widths.map((w) => `${variant(src, w)} ${w}w`).join(", ") };
}

/** Address of the smallest variant, for a thumbnail in a client component (which then needs no manifest). */
export function thumbSrc(src: ImageSource) {
  if (typeof src !== "string") return src.thumb;
  const widths = MANIFEST[src]?.v ?? [];
  return widths.length ? variant(src, Math.min(...widths)) : src;
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: ImageSource;
  /** How wide the image renders, e.g. "(min-width: 1024px) 50vw, 100vw". Defaults to full width. */
  sizes?: string;
  /** What stays in view when the photo is cropped, as CSS object-position. */
  focus?: string;
};

/**
 * Plain <img> with responsive WebP `srcset` from pre-built static variants. Lazy
 * and async by default; pass loading="eager" + fetchPriority="high" above the fold.
 * `focus` says what the crop keeps; a CMS photo brings its own.
 */
export function Img({ src, sizes = "100vw", alt = "", loading = "lazy", decoding = "async", focus, style, ...rest }: Props) {
  const { src: best, srcSet } = sourcesFor(src);
  const objectPosition = focus ?? style?.objectPosition ?? (typeof src === "string" ? undefined : src.focus);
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
      style={objectPosition ? { ...style, objectPosition } : style}
      {...rest}
    />
  );
}
