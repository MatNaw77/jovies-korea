import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/live";
import { SALE_PRODUCTS_QUERY } from "@/lib/queries";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/product-card/ProductCard";
import Link from "next/link";
import { canSeePrices, forViewer } from "@/lib/catalog";

export const metadata: Metadata = { title: "Đang giảm giá" };

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function SalePage() {
  const showPrices = await canSeePrices();
  const { data } = await sanityFetch({ query: SALE_PRODUCTS_QUERY, params: { showPrices } });
  const products: Product[] = forViewer(data ?? [], showPrices);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10">
      {/* Hero banner */}
      <div className="bg-sale text-white py-12 px-8 mb-10 text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/70 mb-2">Thời gian có hạn</p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">Sale</h1>
        {products.length > 0 && (
          <p className="text-sm text-white/80">
            {showPrices
              ? `Giảm đến ${Math.max(...products.map((p) => p.discountValue ?? 0))}% cho các mẫu chọn lọc`
              : "Đăng nhập để xem giá ưu đãi"}
          </p>
        )}
      </div>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted mb-8">
        <Link href="/" className="hover:text-text transition-colors">Trang chủ</Link>
        <span>›</span>
        <span className="text-text">Đang giảm giá</span>
      </nav>

      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
        <p className="text-sm text-muted">{products.length} sản phẩm đang giảm giá</p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="border border-border py-24 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-sm font-medium">Hiện chưa có sản phẩm giảm giá</p>
          <p className="text-xs text-muted">Quay lại sớm để săn deal hời nhé</p>
          <Link
            href="/products"
            className="mt-2 text-xs tracking-widest uppercase border-b border-text pb-0.5 hover:text-muted hover:border-muted transition-colors"
          >
            Xem tất cả sản phẩm
          </Link>
        </div>
      )}
    </div>
  );
}
