import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/live";
import { CATEGORY_PRODUCTS_QUERY } from "@/lib/queries";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import ProductCard from "@/components/product-card/ProductCard";
import Link from "next/link";
import { canSeePrices, forViewer } from "@/lib/catalog";

interface Props { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const label = CATEGORY_LABELS[category];
  if (!label) return { title: "Không tìm thấy danh mục" };
  return { title: label };
}

const VALID_CATEGORIES = Object.keys(CATEGORY_LABELS);

// Prices depend on who is signed in: always render per request, never as static HTML.
export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!VALID_CATEGORIES.includes(category)) notFound();

  const showPrices = await canSeePrices();
  const { data } = await sanityFetch({ query: CATEGORY_PRODUCTS_QUERY, params: { category, showPrices } });
  const products: Product[] = forViewer(data ?? [], showPrices);
  const label = CATEGORY_LABELS[category];

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10">
      {/* Header */}
      <div className="mb-10 pb-6 border-b border-border flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">
            <Link href="/products" className="hover:text-text transition-colors">Tất cả sản phẩm</Link>
            {" / "}
            {label}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">{label}</h1>
          <p className="text-sm text-muted mt-1">{products.length} sản phẩm</p>
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/products"
          className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-border text-muted hover:border-text hover:text-text transition-colors"
        >
          Tất cả
        </Link>
        {VALID_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/category/${c}`}
            className={`text-xs tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors ${
              c === category
                ? "bg-text text-surface border-text"
                : "border-border text-muted hover:border-text hover:text-text"
            }`}
          >
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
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
