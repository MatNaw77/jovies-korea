import Link from "next/link";
import HeroCarousel from "@/components/hero/HeroCarousel";
import ProductCard from "@/components/product-card/ProductCard";
import { sanityFetch } from "@/sanity/lib/live";
import { NEW_ARRIVALS_QUERY, FEATURED_PRODUCTS_QUERY } from "@/lib/queries";
import type { Product } from "@/lib/types";
import { canSeePrices, forViewer } from "@/lib/catalog";
import { CATEGORY_LABELS } from "@/lib/types";

const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const showPrices = await canSeePrices();
  const [{ data: newArrivals }, { data: featured }] = await Promise.all([
    sanityFetch({ query: NEW_ARRIVALS_QUERY, params: { showPrices } }),
    sanityFetch({ query: FEATURED_PRODUCTS_QUERY, params: { showPrices } }),
  ]);

  const newProducts: Product[] = forViewer(newArrivals ?? [], showPrices);
  const featuredProducts: Product[] = forViewer(featured ?? [], showPrices);
  const showFeatured = featuredProducts.length > 0;

  return (
    <div>
      <HeroCarousel />

      {/* Categories strip */}
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-6">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-1">
            <Link
              href="/products"
              className="flex-shrink-0 text-xs tracking-[0.15em] uppercase text-muted hover:text-text border border-border hover:border-text px-4 py-2 transition-colors"
            >
              Tất cả
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.value}
                href={`/category/${c.value}`}
                className="flex-shrink-0 text-xs tracking-[0.15em] uppercase text-muted hover:text-text border border-border hover:border-text px-4 py-2 transition-colors"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-5 lg:px-10 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Mới về</p>
            <h2 className="text-2xl font-semibold tracking-tight">Hàng mới về</h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs tracking-[0.15em] uppercase text-muted hover:text-text transition-colors border-b border-muted hover:border-text pb-0.5"
          >
            Xem tất cả
          </Link>
        </div>

        {newProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
            {newProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="border border-border py-20 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-sm font-medium text-text">Chưa có sản phẩm nào</p>
            <p className="text-xs text-muted max-w-xs">
              Thêm sản phẩm qua{" "}
              <a href="/studio" className="underline hover:text-text">
                Sanity Studio
              </a>{" "}
              để hiển thị tại đây.
            </p>
          </div>
        )}
      </section>

      {/* Banner break */}
      <section className="bg-text text-surface py-16 px-5 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-white/50 mb-2">Seoul, Hàn Quốc</p>
            <h2 className="text-3xl font-semibold tracking-tight max-w-md">
              Thời trang Hàn Quốc chính hãng, giao tận tay bạn.
            </h2>
          </div>
          <Link
            href="/products"
            className="flex-shrink-0 inline-block border border-white text-white text-xs tracking-[0.2em] uppercase px-8 py-4 hover:bg-white hover:text-text transition-colors"
          >
            Khám phá bộ sưu tập
          </Link>
        </div>
      </section>

      {/* Featured */}
      {showFeatured && (
        <section className="max-w-7xl mx-auto px-5 lg:px-10 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Tuyển chọn</p>
              <h2 className="text-2xl font-semibold tracking-tight">Nổi bật</h2>
            </div>
            <Link
              href="/products"
              className="text-xs tracking-[0.15em] uppercase text-muted hover:text-text transition-colors border-b border-muted hover:border-text pb-0.5"
            >
              Xem tất cả
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
            {featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Category grid */}
      <section className="max-w-7xl mx-auto px-5 lg:px-10 py-16 border-t border-border">
        <div className="mb-8">
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Mua sắm theo</p>
          <h2 className="text-2xl font-semibold tracking-tight">Danh mục</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/category/${c.value}`}
              className="group border border-border hover:border-text transition-colors py-8 flex items-center justify-center"
            >
              <span className="text-xs tracking-[0.15em] uppercase text-muted group-hover:text-text transition-colors">
                {c.label}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
