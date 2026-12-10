import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { salePrice, formatPrice } from "@/lib/types";
import { urlFor } from "@/lib/images";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { name, slug, price, priceLabel, isDiscount, discountValue, images, createdAt } = product;
  const imageUrl = images?.[0] ? urlFor(images[0]).width(600).height(750).fit("crop").url() : null;
  const hasPrice = typeof price === "number";
  const final = hasPrice && isDiscount && discountValue ? salePrice(price, discountValue) : null;

  const isNew =
    new Date(createdAt) > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  return (
    <Link href={`/products/${slug.current}`} className="group block">
      <div className="relative overflow-hidden bg-border aspect-[3/4] mb-3">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-border flex items-center justify-center">
            <span className="text-subtle text-xs tracking-widest uppercase">Chưa có ảnh</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isDiscount && (
            <span className="bg-sale text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5">
              {discountValue ? `-${Math.round(discountValue)}%` : "Sale"}
            </span>
          )}
          {isNew && !isDiscount && (
            <span className="bg-text text-surface text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5">
              Mới
            </span>
          )}
        </div>
      </div>

      <div className="space-y-0.5">
        <p className="text-sm font-medium text-text truncate group-hover:text-muted transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-2">
          {!hasPrice && priceLabel ? (
            <span className="text-sm text-muted">{priceLabel}</span>
          ) : !hasPrice ? (
            <span className="text-xs text-subtle">Đăng nhập để xem giá</span>
          ) : final ? (
            <>
              <span className="text-sm text-sale font-medium">{formatPrice(final)}</span>
              <span className="text-xs text-subtle line-through">{formatPrice(price)}</span>
            </>
          ) : (
            <span className="text-sm text-muted">{formatPrice(price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
