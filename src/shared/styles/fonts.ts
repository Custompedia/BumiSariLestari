import localFont from "next/font/local";

/*
 * Fraunces (display, variable weight + optical size) and Manrope (text),
 * both SIL Open Font License, latin subset from Fontsource 5.3.2. Kept in the
 * repo so every build renders identical line breaks.
 */
export const display = localFont({
  src: [
    { path: "../../assets/fonts/fraunces-latin-opsz-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../../assets/fonts/fraunces-latin-opsz-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const body = localFont({
  src: [{ path: "../../assets/fonts/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-body-face",
  display: "swap",
  adjustFontFallback: "Arial",
});
