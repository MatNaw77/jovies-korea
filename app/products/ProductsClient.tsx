"use client";
import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/product-card/ProductCard";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { SlidersHorizontal, X } from "lucide-react";

const SORT_OPTIONS = [
  { label: "Mới nhất", value: "newest" },
  { label: "Giá: Thấp đến cao", value: "price-asc" },
  { label: "Giá: Cao đến thấp", value: "price-desc" },
];

const GENDER_LABELS: Record<string, string> = { "": "Tất cả", women: "Nữ", men: "Nam" };

const ALL_CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

export default function ProductsClient({ products, showPrices }: { products: Product[]; showPrices: boolean }) {
  const searchParams = useSearchParams();
  // Price sorting would reveal relative prices, so it only exists for signed-in users.
  const sortOptions = showPrices ? SORT_OPTIONS : SORT_OPTIONS.filter((o) => !o.value.startsWith("price"));
  const requestedSort = searchParams.get("sort") ?? "newest";
  const initialSort = sortOptions.some((o) => o.value === requestedSort) ? requestedSort : "newest";
  const initialGender = searchParams.get("gender") ?? "";

  const [sort, setSort] = useState(initialSort);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedGender, setSelectedGender] = useState(initialGender);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCategory) result = result.filter((p) => p.category === selectedCategory);
    if (selectedGender) result = result.filter((p) => p.gender === selectedGender || p.gender === "unisex");
    if (showPrices && sort === "price-asc") result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    else if (showPrices && sort === "price-desc") result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    else result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }, [products, selectedCategory, selectedGender, sort, showPrices]);

  const hasFilters = !!selectedCategory || !!selectedGender;

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1">Jovies Korea</p>
        <h1 className="text-2xl font-semibold tracking-tight">Tất cả sản phẩm</h1>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-border">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-muted hover:text-text transition-colors border border-border hover:border-text px-3 py-2"
          >
            <SlidersHorizontal size={14} />
            Bộ lọc
          </button>
          {hasFilters && (
            <button
              onClick={() => { setSelectedCategory(""); setSelectedGender(""); }}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-text transition-colors"
            >
              <X size={12} />
              Xóa lọc
            </button>
          )}
          <span className="text-xs text-subtle">{filtered.length} sản phẩm</span>
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="text-xs tracking-wide text-muted bg-transparent border border-border px-3 py-2 focus:outline-none focus:border-text appearance-none cursor-pointer hover:border-text transition-colors pr-6"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Filters panel */}
      {filtersOpen && (
        <div className="mb-8 p-5 border border-border bg-surface">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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

            <div>
              <p className="text-[10px] tracking-[0.15em] uppercase text-subtle mb-3">Giới tính</p>
              <div className="flex flex-wrap gap-2">
                {["", "women", "men"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGender(g)}
                    className={`text-xs tracking-wide px-3 py-1.5 border transition-colors ${
                      selectedGender === g
                        ? "bg-text text-surface border-text"
                        : "border-border text-muted hover:border-text hover:text-text"
                    }`}
                  >
                    {GENDER_LABELS[g] ?? g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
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
              onClick={() => { setSelectedCategory(""); setSelectedGender(""); }}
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
