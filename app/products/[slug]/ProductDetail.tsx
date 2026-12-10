"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { salePrice, formatPrice, CATEGORY_LABELS } from "@/lib/types";
import { urlFor } from "@/lib/images";
import { useCart } from "@/lib/cart-context";


const SIZE_LABELS: Record<string, string> = { "ONE SIZE": "Freesize", SMALL: "Nhỏ", LARGE: "To" };

function sizeLabel(size: string): string {
  return SIZE_LABELS[size] ?? size;
}

export default function ProductDetail({ product, showPrices }: { product: Product; showPrices: boolean }) {
  const {
    _id, name, slug, category, description, price, priceLabel,
    isDiscount, discountValue, images, sizes, stock,
  } = product;

  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { dispatch } = useCart();

  const final = typeof price === "number" && isDiscount && discountValue ? salePrice(price, discountValue) : null;
  const imageUrls = images?.map((img) =>
    urlFor(img).width(900).height(1125).fit("crop").url()
  ) ?? [];

  const hasSizes = sizes && sizes.length > 0;
  const canAdd = showPrices && typeof price === "number" && (!hasSizes || !!selectedSize) && stock > 0;
  const loginHref = `/login?next=${encodeURIComponent(`/products/${slug.current}`)}`;

  function handleAddToCart() {
    if (!canAdd || typeof price !== "number") return;
    dispatch({
      type: "ADD_ITEM",
      item: {
        productId: _id,
        name,
        price: final ?? price,
        originalPrice: final ? price : undefined,
        size: selectedSize || "ONE SIZE",
        imageUrl: imageUrls[0] ?? "",
        quantity: qty,
        slug: slug.current,
      },
    });
    dispatch({ type: "OPEN_CART" });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted mb-4 sm:mb-8 whitespace-nowrap min-w-0">
        <Link href="/" className="hidden sm:inline hover:text-text transition-colors">Trang chủ</Link>
        <ChevronRight size={12} className="hidden sm:block flex-shrink-0" />
        <Link href="/products" className="hover:text-text transition-colors">Sản phẩm</Link>
        <ChevronRight size={12} className="flex-shrink-0" />
        {category && (
          <>
            <Link href={`/category/${category}`} className="hover:text-text transition-colors capitalize">
              {CATEGORY_LABELS[category] ?? category}
            </Link>
            <ChevronRight size={12} className="flex-shrink-0" />
          </>
        )}
        <span className="text-text truncate min-w-0">{name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 xl:gap-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-[3/4] bg-border overflow-hidden">
            {imageUrls[activeImg] ? (
              <Image
                src={imageUrls[activeImg]}
                alt={name}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs text-subtle uppercase tracking-widest">Chưa có ảnh</span>
              </div>
            )}
            {isDiscount && (
              <span className="absolute top-4 left-4 bg-sale text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1">
                {discountValue ? `-${Math.round(discountValue)}%` : "Sale"}
              </span>
            )}
          </div>

          {imageUrls.length > 1 && (
            <div className="grid grid-cols-5 gap-2 sm:flex sm:gap-2">
              {imageUrls.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  aria-label={`Ảnh ${i + 1}`}
                  className={`relative aspect-[4/5] sm:aspect-auto sm:flex-shrink-0 sm:w-20 sm:h-24 overflow-hidden border-2 transition-colors ${
                    activeImg === i ? "border-text" : "border-transparent"
                  }`}
                >
                  <Image src={url} alt={`${name} ${i + 1}`} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="lg:py-4 flex flex-col gap-5 sm:gap-6">
          <div>
            {category && (
              <Link
                href={`/category/${category}`}
                className="text-[10px] tracking-[0.2em] uppercase text-muted hover:text-text transition-colors"
              >
                {CATEGORY_LABELS[category] ?? category}
              </Link>
            )}
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1 mb-3">{name}</h1>

            <div className="flex items-baseline gap-3">
              {typeof price !== "number" && priceLabel ? (
                <span className="text-xl font-semibold">{priceLabel}</span>
              ) : typeof price !== "number" ? (
                <Link
                  href={loginHref}
                  className="text-sm text-muted border-b border-muted pb-0.5 hover:text-text hover:border-text transition-colors"
                >
                  Đăng nhập để xem giá
                </Link>
              ) : final ? (
                <>
                  <span className="text-xl font-semibold text-sale">{formatPrice(final)}</span>
                  <span className="text-base text-subtle line-through">{formatPrice(price)}</span>
                  <span className="text-xs text-sale bg-sale-light px-2 py-0.5">
                    Giảm {Math.round(discountValue ?? 0)}%
                  </span>
                </>
              ) : (
                <span className="text-xl font-semibold">{formatPrice(price)}</span>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-6">
            {/* Size selector */}
            {hasSizes && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs tracking-[0.1em] uppercase text-muted">Kích cỡ</p>
                  {selectedSize && (
                    <span className="text-xs text-text font-medium">{sizeLabel(selectedSize)}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size === selectedSize ? "" : size)}
                      className={`min-w-[52px] h-10 text-xs font-medium border transition-colors ${
                        selectedSize === size
                          ? "bg-text text-surface border-text"
                          : "border-border text-muted hover:border-text hover:text-text"
                      }`}
                    >
                      {sizeLabel(size)}
                    </button>
                  ))}
                </div>
                {hasSizes && !selectedSize && (
                  <p className="text-[11px] text-muted mt-2">Vui lòng chọn size</p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="text-xs tracking-[0.1em] uppercase text-muted mb-3">Số lượng</p>
              <div className="flex items-center gap-0 border border-border w-fit">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-muted hover:text-text transition-colors"
                  aria-label="Giảm số lượng"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 h-10 flex items-center justify-center text-sm font-medium border-x border-border">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-muted hover:text-text transition-colors"
                  aria-label="Tăng số lượng"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Stock */}
            {stock <= 5 && stock > 0 && (
              <p className="text-xs text-sale font-medium">Chỉ còn {stock} sản phẩm</p>
            )}
            {stock === 0 && (
              <p className="text-xs text-muted font-medium uppercase tracking-wide">Hết hàng</p>
            )}

            {/* Add to cart */}
            {!showPrices ? (
              <Link
                href={loginHref}
                className="w-full flex items-center justify-center gap-2 py-4 text-sm font-semibold tracking-[0.15em] uppercase bg-text text-surface hover:bg-muted transition-colors"
              >
                Đăng nhập để mua hàng
              </Link>
            ) : (
            <button
              onClick={handleAddToCart}
              disabled={!canAdd}
              className={`w-full flex items-center justify-center gap-2 py-4 text-sm font-semibold tracking-[0.15em] uppercase transition-colors ${
                canAdd
                  ? added
                    ? "bg-text text-surface opacity-70"
                    : "bg-text text-surface hover:bg-muted"
                  : "bg-border text-subtle cursor-not-allowed"
              }`}
            >
              <ShoppingBag size={16} />
              {added ? "Đã thêm vào giỏ!" : stock === 0 ? "Hết hàng" : typeof price !== "number" ? "Nhắn shop để hỏi giá" : "Thêm vào giỏ hàng"}
            </button>
            )}
          </div>

          {/* Description */}
          {description && (
            <div className="border-t border-border pt-6">
              <p className="text-xs tracking-[0.1em] uppercase text-muted mb-3">Mô tả sản phẩm</p>
              <p className="text-sm text-muted leading-relaxed">{description}</p>
            </div>
          )}

          {/* Meta */}
          <div className="border-t border-border pt-4 text-xs text-subtle space-y-1.5">
            {category && (
              <p>Danh mục: <span className="text-muted">{CATEGORY_LABELS[category] ?? category}</span></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
