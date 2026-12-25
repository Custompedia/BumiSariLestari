import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { openPreview } from "@/shared/cms";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { PreviewBar } from "@/shared/ui/PreviewBar";
import { ContactPage } from "@/features/contact";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  await openPreview(searchParams);
  const t = await getDictionary(lang);
  return pageMetadata({ lang, page: "contact", title: t.nav.contact, description: t.contactPage.metaDescription });
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const preview = await openPreview(searchParams);
  const t = await getDictionary(lang);
  return (
    <>
      <ContactPage lang={lang} t={t} />
      {preview && <PreviewBar draft={preview.draft} t={t.preview} />}
    </>
  );
}
