import { CENTER, objectPosition, type Focus, type MediaMeta } from "@cms/content";

/** A photo uploaded in the CMS, ready to show. */
export type LibraryPhoto = {
  src: string;
  srcSet: string;
  /** The smallest size. */
  thumb: string;
  w: number;
  h: number;
  /** What stays in view when the photo is cropped, as CSS object-position; left out for the middle. */
  focus?: string;
};

/** A photo under public/ (its path), or one from the CMS. */
export type ImageSource = string | LibraryPhoto;

/** Widest size used where a browser or a share card takes only one address. */
export const SRC_MAX = 1600;

export const widestUpTo = (widths: readonly number[], max: number) => [...widths].sort((a, b) => b - a).find((w) => w <= max) ?? Math.min(...widths);

/** Addresses of an upload: /media/<id>-<width>.webp (cms/media.ts). */
export function libraryPhoto(id: string, meta: MediaMeta, focus: Focus = CENTER): LibraryPhoto {
  const url = (w: number) => `/media/${id}-${w}.webp`;
  const widths = [...meta.s].sort((a, b) => a - b);
  const centred = focus.x === CENTER.x && focus.y === CENTER.y;
  return {
    src: url(widestUpTo(widths, SRC_MAX)),
    srcSet: widths.map((w) => `${url(w)} ${w}w`).join(", "),
    thumb: url(widths[0]),
    w: meta.w,
    h: meta.h,
    ...(centred ? {} : { focus: objectPosition(focus) }),
  };
}

/** One address for a photo, for share cards and React keys. */
export const srcOf = (image: ImageSource) => (typeof image === "string" ? image : image.src);
