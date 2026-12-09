import type { Metadata } from "next";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import { ALL_PRODUCTS_QUERY } from "@/lib/queries";
import type { Product } from "@/lib/types";
import ProductsClient from "./ProductsClient";
import { canSeePrices, forViewer } from "@/lib/catalog";

export const metadata: Metadata = { title: "Tất cả sản phẩm" };

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const showPrices = await canSeePrices();
  const { data } = await sanityFetch({ query: ALL_PRODUCTS_QUERY, params: { showPrices } });
  const products: Product[] = forViewer(data ?? [], showPrices);
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-5 py-10 text-sm text-muted">Đang tải…</div>}>
      <ProductsClient products={products} showPrices={showPrices} />
    </Suspense>
  );
}
