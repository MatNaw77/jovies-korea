"use client";
import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/product-card/ProductCard";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

const SORT_OPTIONS = [
  { label: "Mới nhất", value: "newest" },
  { label: "Giá: Thấp đến cao", value: "price-asc" },
  { label: "Giá: Cao đến thấp", value: "price-desc" },
];

const ALL_CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

export default function ProductsClient({ products, showPrices }: { products: Product[]; showPrices: boolean }) {
  const searchParams = useSearchParams();
  // Price sorting would reveal relative prices, so it only exists for signed-in users.
  const sortOptions = showPrices ? SORT_OPTIONS : SORT_OPTIONS.filter((o) => !o.value.startsWith("price"));
  const requestedSort = searchParams.get("sort") ?? "newest";
  const initialSort = sortOptions.some((o) => o.value === requestedSort) ? requestedSort : "newest";

  const [sort, setSort] = useState(initialSort);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCategory) result = result.filter((p) => p.category === selectedCategory);
    if (showPrices && sort === "price-asc") result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    else if (showPrices && sort === "price-desc") result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    else result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }, [products, selectedCategory, sort, showPrices]);

  const hasFilters = !!selectedCategory;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      {/* Header */}
      <div className="mb-5 sm:mb-8">
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1">Jovies Korea</p>
        <h1 className="text-2xl font-semibold tracking-tight">Tất cả quần áo Hàn Quốc</h1>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8 pb-4 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-muted hover:text-text transition-colors border border-border hover:border-text px-3 py-2"
          >
            <SlidersHorizontal size={14} />
            Bộ lọc
          </button>
          {hasFilters && (
            <button
              onClick={() => { setSelectedCategory(""); }}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-text transition-colors"
            >
              <X size={12} />
              Xóa lọc
            </button>
          )}
          <span className="text-xs text-subtle whitespace-nowrap">{filtered.length} sản phẩm</span>
        </div>

        <div className="relative flex-shrink-0">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sắp xếp"
            className="text-xs tracking-wide text-muted bg-transparent border border-border pl-3 pr-8 py-2 focus:outline-none focus:border-text appearance-none cursor-pointer hover:border-text transition-colors"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
        </div>
      </div>

      {/* Filters panel */}
      {filtersOpen && (
        <div className="mb-8 p-5 border border-border bg-surface">
          <div>
            <div>
              <p className="text-[10px] tracking-[0.15em] uppercase text-subtle mb-3">Danh mục</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`text-xs tracking-wide px-3 py-1.5 border transition-colors ${
                    !selectedCategory
                      ? "bg-text text-surface border-text"
                      : "border-border text-muted hover:border-text hover:text-text"
                  }`}
                >
                  Tất cả
                </button>
                {ALL_CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setSelectedCategory(c.value === selectedCategory ? "" : c.value)}
                    className={`text-xs tracking-wide px-3 py-1.5 border transition-colors ${
                      selectedCategory === c.value
                        ? "bg-text text-surface border-text"
                        : "border-border text-muted hover:border-text hover:text-text"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
          {filtered.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="border border-border py-24 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-sm font-medium">Không tìm thấy sản phẩm</p>
          <p className="text-xs text-muted">Hãy thử thay đổi bộ lọc</p>
          {hasFilters && (
            <button
              onClick={() => { setSelectedCategory(""); }}
              className="text-xs tracking-widest uppercase border-b border-text pb-0.5 mt-2 hover:text-muted hover:border-muted transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      )}
    </div>
  );
}
