import type { Metadata } from "next";
import { listProducts } from "@/lib/products";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/product-card/ProductCard";
import Link from "next/link";
import { canSeePrices, forViewer } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sale quần áo Hàn Quốc – Đang giảm giá",
  description:
    "Săn sale quần áo Hàn Quốc chính hãng tại Jovies Korea – áo, váy, quần, áo khoác và phụ kiện thời trang Hàn Quốc đang giảm giá.",
  alternates: { canonical: "/sale" },
  openGraph: { url: "/sale", locale: "vi_VN" },
};

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function SalePage() {
  const showPrices = await canSeePrices();
  const products: Product[] = forViewer(await listProducts({ onlyDiscount: true }, showPrices), showPrices);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      {/* Hero banner */}
      <div className="bg-sale text-white py-8 sm:py-12 px-5 sm:px-8 mb-6 sm:mb-10 text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/70 mb-2">Thời gian có hạn</p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight mb-2 sm:mb-3">Sale</h1>
        {products.length > 0 && (
          <p className="text-sm text-white/80">
            {showPrices
              ? `Giảm đến ${Math.max(...products.map((p) => p.discountValue ?? 0))}% cho các mẫu chọn lọc`
              : "Đăng nhập để xem giá ưu đãi"}
          </p>
        )}
      </div>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted mb-5 sm:mb-8">
        <Link href="/" className="hover:text-text transition-colors">Trang chủ</Link>
        <span>›</span>
        <span className="text-text">Đang giảm giá</span>
      </nav>

      <div className="flex items-center justify-between mb-6 sm:mb-8 pb-4 border-b border-border">
        <p className="text-sm text-muted">{products.length} sản phẩm đang giảm giá</p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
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
