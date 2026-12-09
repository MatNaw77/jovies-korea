import type { Metadata } from "next";
import { Suspense } from "react";
import { listProducts } from "@/lib/products";
import type { Product } from "@/lib/types";
import ProductsClient from "./ProductsClient";
import { canSeePrices, forViewer } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Quần áo Hàn Quốc – Tất cả sản phẩm",
  description:
    "Tất cả quần áo Hàn Quốc chính hãng tại Jovies Korea: áo thun, hoodie, áo khoác, váy, chân váy, quần, túi xách, giày và phụ kiện. Thời trang Hàn Quốc nam nữ, giao toàn quốc.",
  // Sorting/filter query strings (?sort=, ?gender=) all point to the one canonical listing.
  alternates: { canonical: "/products" },
  openGraph: { url: "/products", locale: "vi_VN" },
};

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const showPrices = await canSeePrices();
  const products: Product[] = forViewer(await listProducts({}, showPrices), showPrices);
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-5 py-10 text-sm text-muted">Đang tải…</div>}>
      <ProductsClient products={products} showPrices={showPrices} />
    </Suspense>
  );
}
