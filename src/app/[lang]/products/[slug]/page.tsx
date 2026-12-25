import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { CMS_ON } from "@/shared/cms";
import { srcOf } from "@/shared/ui/image-source";
import { PreviewBar } from "@/shared/ui/PreviewBar";
import { PRODUCTS, ProductDetailPage, getDraftProduct, getProduct } from "@/features/products";

type Props = PageProps<"/[lang]/products/[slug]">;

/** Built ahead while there is no CMS (src/shared/cms); with one, every visit asks for the product. */
export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));

/** The product at this address, or its draft when the page was opened through the dashboard's Preview link. */
async function load({ params, searchParams }: Props) {
  const { slug } = await params;
  const token = CMS_ON ? (await searchParams).preview : undefined;
  if (typeof token !== "string") return { product: await getProduct(slug) };
  const draft = await getDraftProduct(slug, token);
  return { product: draft ?? (await getProduct(slug)), preview: { draft: draft !== undefined } };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, slug } = await props.params;
  const { product } = await load(props);
  if (!hasLocale(lang) || !product) return {};
  const t = await getDictionary(lang);
  const name = pick(product.name, lang);
  return pageMetadata({ lang, page: `products/${slug}`, title: name, description: fill(t.productDetail.metaDescription, { name, summary: pick(product.summary, lang) }), image: product.image && srcOf(product.image) });
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const { product, preview } = await load(props);
  if (!hasLocale(lang) || !product) notFound();
  const t = await getDictionary(lang);
  return (
    <>
      <ProductDetailPage product={product} lang={lang} t={t} />
      {preview && <PreviewBar draft={preview.draft} t={t.preview} />}
    </>
  );
}
