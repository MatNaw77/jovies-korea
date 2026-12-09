import type { Metadata } from "next";
import Link from "next/link";
import HeroCarousel from "@/components/hero/HeroCarousel";
import { heroImages, logoSrc } from "@/lib/brand-assets";
import ProductCard from "@/components/product-card/ProductCard";
import { listProducts } from "@/lib/products";
import type { Product } from "@/lib/types";
import { canSeePrices, forViewer } from "@/lib/catalog";
import { CATEGORY_LABELS } from "@/lib/types";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, jsonLd } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

function homeJsonLd(logo: string | null, photos: string[]) {
  return [
  {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    logo: `${SITE_URL}${logo ?? "/icon.jpg"}`,
    image: photos.filter((p) => !p.endsWith(".avif")).map((p) => `${SITE_URL}${p}`),
    address: { "@type": "PostalAddress", addressLocality: "Hà Nội", addressCountry: "VN" },
    areaServed: { "@type": "Country", name: "Vietnam" },
    knowsLanguage: "vi",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Jovies Korea – Quần áo Hàn Quốc",
    url: SITE_URL,
    inLanguage: "vi-VN",
  },
  ];
}

const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const showPrices = await canSeePrices();
  const [newArrivals, featured] = await Promise.all([
    listProducts({ limit: 8 }, showPrices),
    listProducts({ onlyFeatured: true, limit: 8 }, showPrices),
  ]);

  const newProducts: Product[] = forViewer(newArrivals, showPrices);
  const featuredProducts: Product[] = forViewer(featured, showPrices);
  const showFeatured = featuredProducts.length > 0;
  const photos = heroImages();

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeJsonLd(logoSrc(), photos)) }} />
      <HeroCarousel images={photos} />

      {/* Categories strip */}
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-4 sm:py-6">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-10 sm:py-16">
        <div className="flex items-end justify-between mb-6 sm:mb-8">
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
            {newProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="border border-border py-20 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-sm font-medium text-text">Chưa có sản phẩm nào</p>
            <p className="text-xs text-muted max-w-xs">
              Quản trị viên có thể thêm sản phẩm trong{" "}
              <Link href="/admin/products" className="underline hover:text-text">
                trang quản trị
              </Link>
              .
            </p>
          </div>
        )}
      </section>

      {/* Banner break */}
      <section className="bg-text text-surface py-10 sm:py-16 px-4 sm:px-5 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-white/50 mb-2">Seoul, Hàn Quốc</p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight max-w-md">
              Quần áo Hàn Quốc chính hãng, giao tận tay bạn.
            </h1>
            <p className="text-sm text-white/60 mt-3 max-w-md leading-6">
              Thời trang Hàn Quốc nam nữ nhập trực tiếp từ Seoul — áo, váy, quần, áo khoác, túi xách và
              phụ kiện. Giao hàng toàn quốc.
            </p>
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
        <section className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-10 sm:py-16">
          <div className="flex items-end justify-between mb-6 sm:mb-8">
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
            {featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Category grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-10 sm:py-16 border-t border-border">
        <div className="mb-6 sm:mb-8">
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Mua sắm theo</p>
          <h2 className="text-2xl font-semibold tracking-tight">Danh mục</h2>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/category/${c.value}`}
              className="group border border-border hover:border-text transition-colors py-4 sm:py-8 px-2 flex items-center justify-center text-center"
            >
              <span className="text-[10px] sm:text-xs tracking-[0.1em] sm:tracking-[0.15em] uppercase text-muted group-hover:text-text transition-colors">
                {c.label}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
