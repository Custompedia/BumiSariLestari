import type { Metadata } from "next";
import "@/shared/styles/globals.css";
import { SITE_NAME } from "@/shared/config/site";
import en from "@/shared/i18n/dictionaries/en.json";
import { IntroNow } from "@/shared/motion/IntroNow";
import { MotionFlag } from "@/shared/motion/MotionFlag";
import { body, display } from "@/shared/styles/fonts";
import { NotFound } from "@/features/not-found";

export const metadata: Metadata = { title: `${en.notFound.metaTitle} — ${SITE_NAME}`, robots: { index: false } };

/** proxy.ts gives every path a language, so the address tells which one this page is in. */
const LANG = `if(/^\\/id(\\/|$)/.test(location.pathname))document.documentElement.lang="id"`;

/** Any address without a route. The root layout sits under [lang], so this is a document of its own (next.config.ts, globalNotFound). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <MotionFlag />
        <script dangerouslySetInnerHTML={{ __html: LANG }} />
      </head>
      <body className="bg-forest font-sans text-ink">
        <IntroNow />
        <NotFound />
      </body>
    </html>
  );
}
