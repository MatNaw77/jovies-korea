import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/live";
import { PRODUCT_BY_SLUG_QUERY } from "@/lib/queries";
import type { Product } from "@/lib/types";
import ProductDetail from "./ProductDetail";
import { canSeePrices, forViewer, redactPrices } from "@/lib/catalog";

interface Props { params: Promise<{ slug: string }> }

// Prices depend on who is signed in, so this page must never be prerendered or cached as static HTML.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await sanityFetch({ query: PRODUCT_BY_SLUG_QUERY, params: { slug, showPrices: false } });
  if (!data) return { title: "Không tìm thấy sản phẩm" };
  return {
    title: data.name,
    // Metadata is public (search engines, link previews), so prices are always removed here.
    description: redactPrices(data.description) ?? `Mua ${data.name} tại Jovies Korea`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const showPrices = await canSeePrices();
  const { data } = await sanityFetch({ query: PRODUCT_BY_SLUG_QUERY, params: { slug, showPrices } });
  if (!data) notFound();
  const product: Product = forViewer(data as Product, showPrices);
  return <ProductDetail product={product} showPrices={showPrices} />;
}
