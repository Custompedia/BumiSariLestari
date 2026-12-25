import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@/shared/styles/globals.css";
import { hasLocale, locales } from "@/shared/i18n/config";
import { getCms } from "@/shared/cms";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { INDEXABLE, SITE_NAME, SITE_URL } from "@/shared/config/site";
import { Cursor } from "@/shared/layout/Cursor";
import { Loader } from "@/shared/layout/Loader";
import { MotionFlag } from "@/shared/motion/MotionFlag";
import { SmoothScroll } from "@/shared/motion/SmoothScroll";
import { body, display } from "@/shared/styles/fonts";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** What every page shares. Each page adds its own title, canonical and hreflang with pageMetadata(). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: { default: t.meta.title, template: `%s — ${SITE_NAME}` },
    description: t.meta.description,
    robots: { index: INDEXABLE, follow: INDEXABLE },
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export const viewport: Viewport = { themeColor: "#f4f1e8", colorScheme: "light" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  await getCms(); // with a CMS every page is made on request, also the ones without products
  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <MotionFlag />
      </head>
      <body className="bg-paper font-sans text-ink">
        <Loader />
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor labels={t.cursor} />
      </body>
    </html>
  );
}
