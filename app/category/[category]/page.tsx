import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listProducts } from "@/lib/products";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import ProductCard from "@/components/product-card/ProductCard";
import Link from "next/link";
import ScrollRow from "@/components/ScrollRow";
import { canSeePrices, forViewer } from "@/lib/catalog";
import { CATEGORY_SEO, SITE_URL, jsonLd } from "@/lib/site";

interface Props { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const label = CATEGORY_LABELS[category];
  if (!label) return { title: "Không tìm thấy danh mục", robots: { index: false } };
  const title = `${label} Hàn Quốc chính hãng`;
  const description = CATEGORY_SEO[category] ?? `${label} Hàn Quốc chính hãng tại Jovies Korea.`;
  const path = `/category/${category}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description, locale: "vi_VN" },
  };
}

const VALID_CATEGORIES = Object.keys(CATEGORY_LABELS);

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!VALID_CATEGORIES.includes(category)) notFound();

  const showPrices = await canSeePrices();
  const products: Product[] = forViewer(await listProducts({ category }, showPrices), showPrices);
  const label = CATEGORY_LABELS[category];

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: `${label} Hàn Quốc`, item: `${SITE_URL}/category/${category}` },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
      {/* Header */}
      <div className="mb-5 sm:mb-10 pb-4 sm:pb-6 border-b border-border flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">
            <Link href="/products" className="hover:text-text transition-colors">Tất cả sản phẩm</Link>
            {" / "}
            {label}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{label} Hàn Quốc</h1>
          {CATEGORY_SEO[category] && <p className="text-sm text-muted mt-2 max-w-2xl">{CATEGORY_SEO[category]}</p>}
          <p className="text-sm text-muted mt-1">{products.length} sản phẩm</p>
        </div>
      </div>

      {/* Category pills */}
      <ScrollRow className="mb-6 sm:mb-8">
        <Link
          href="/products"
          className="flex-shrink-0 whitespace-nowrap text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-border text-muted hover:border-text hover:text-text transition-colors"
        >
          Tất cả
        </Link>
        {VALID_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/category/${c}`}
            aria-current={c === category ? "page" : undefined}
            className={`flex-shrink-0 whitespace-nowrap text-xs tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors ${
              c === category
                ? "bg-text text-surface border-text"
                : "border-border text-muted hover:border-text hover:text-text"
            }`}
          >
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </ScrollRow>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="border border-border py-24 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-sm font-medium">Chưa có sản phẩm trong danh mục {label}</p>
          <p className="text-xs text-muted">Quay lại sau hoặc xem các danh mục khác nhé</p>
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
