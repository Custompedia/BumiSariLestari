import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { openPreview } from "@/shared/cms";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { PreviewBar } from "@/shared/ui/PreviewBar";
import { HomePage } from "@/features/home";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  await openPreview(searchParams);
  const t = await getDictionary(lang);
  const meta = pageMetadata({ lang, page: "", title: t.meta.title, description: t.meta.description });
  // The home title already carries the company name: skip the layout's title template.
  return { ...meta, title: { absolute: t.meta.title } };
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const preview = await openPreview(searchParams);
  const t = await getDictionary(lang);
  return (
    <>
      <HomePage lang={lang} t={t} />
      {preview && <PreviewBar draft={preview.draft} t={t.preview} />}
    </>
  );
}
