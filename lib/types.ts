export interface SanityImage {
  _key: string;
  asset: { _ref: string; _type: string };
  hotspot?: { x: number; y: number; width: number; height: number };
}

export interface Product {
  _id: string;
  name: string;
  slug: { current: string };
  category: string;
  description: string;
  /** Removed on the server for visitors who are not signed in (see lib/catalog.ts). */
  price?: number;
  /** Shown instead of a price when the product has none yet (e.g. "1.xxx.000₫"). Hidden like price. */
  priceLabel?: string;
  images: SanityImage[];
  sizes: string[];
  stock: number;
  isFeatured: boolean;
  isDiscount: boolean;
  /** Removed together with price for visitors who are not signed in. */
  discountValue?: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  size: string;
  imageUrl: string;
  quantity: number;
  slug: string;
}

export const CATEGORY_LABELS: Record<string, string> = {
  tops: "Áo",
  knitwear: "Áo len",
  "t-shirts": "Áo thun",
  hoodies: "Áo hoodie",
  sweatshirts: "Áo nỉ",
  jackets: "Áo khoác",
  dresses: "Váy liền",
  skirts: "Chân váy",
  "long-pants": "Quần dài",
  "short-pants": "Quần short",
  sets: "Set đồ",
  bags: "Túi xách",
  shoes: "Giày",
  accessories: "Phụ kiện",
};


export const SIZE_OPTIONS: { value: string; label: string }[] = [
  { value: "XXS", label: "XXS" },
  { value: "XS", label: "XS" },
  { value: "S", label: "S" },
  { value: "M", label: "M" },
  { value: "L", label: "L" },
  { value: "XL", label: "XL" },
  { value: "XXL", label: "XXL" },
  { value: "XXXL", label: "XXXL" },
  { value: "ONE SIZE", label: "Freesize" },
  { value: "SMALL", label: "Nhỏ" },
  { value: "LARGE", label: "To" },
];

export function salePrice(price: number, discountValue?: number): number {
  if (!discountValue) return price;
  return Math.round((price * (1 - discountValue / 100)) / 1000) * 1000;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value) + "₫";
}
