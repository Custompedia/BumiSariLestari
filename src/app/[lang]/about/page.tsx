import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { AboutPage } from "@/features/about";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata({ lang, page: "about", title: t.nav.about, description: t.about.metaDescription });
}

export default async function Page({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <AboutPage lang={lang} t={await getDictionary(lang)} />;
}
