import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { ProductDetailPage, getAllProducts, getProduct } from "@/features/products";

/** Only the products we have; any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => getAllProducts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const product = getProduct(slug);
  if (!hasLocale(lang) || !product) return {};
  const t = await getDictionary(lang);
  const name = pick(product.name, lang);
  return pageMetadata({ lang, page: `products/${slug}`, title: name, description: fill(t.productDetail.metaDescription, { name, summary: pick(product.summary, lang) }), image: product.image });
}

export default async function Page({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { lang, slug } = await params;
  const product = getProduct(slug);
  if (!hasLocale(lang) || !product) notFound();
  return <ProductDetailPage product={product} lang={lang} t={await getDictionary(lang)} />;
}
