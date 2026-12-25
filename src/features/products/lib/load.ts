import "server-only";
import { cache } from "react";
import { getContent, getPreview, type Snapshot } from "@/shared/cms";
import { PRODUCTS } from "../data/products";
import type { Product } from "../types";
import { fromContent } from "./content";

const from = cache(({ products, media }: Snapshot): readonly Product[] => products?.map((p) => fromContent(p, media)) ?? PRODUCTS);

export const loadProducts = async () => from(await getContent());

/** The draft of this product behind a Preview link; undefined when the link is over or belongs to another product. */
export async function getDraftProduct(slug: string, token: string) {
  const preview = await getPreview(token);
  return preview?.kind === "product" && preview.ref === slug ? from(preview.snapshot).find((p) => p.slug === slug) : undefined;
}
