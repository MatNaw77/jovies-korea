import "server-only";
import type { Collection, Filter, FindOptions } from "mongodb";
import { db } from "./db";
import type { Product, SanityImage } from "./types";

/** Product as stored in MongoDB. Images stay on the Sanity image CDN; only their references live here. */
export interface ProductDoc {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  /** Missing for products posted without a price; then priceLabel says what to show (e.g. "1.xxx.000₫"). */
  price?: number;
  priceLabel?: string;
  isDiscount: boolean;
  discountValue?: number;
  isFeatured: boolean;
  images: SanityImage[];
  sizes: string[];
  colors: string[];
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

const g = globalThis as unknown as { _productsIndexed?: boolean };

export async function products(): Promise<Collection<ProductDoc>> {
  const col = (await db()).collection<ProductDoc>("products");
  if (!g._productsIndexed) {
    await Promise.all([
      col.createIndex({ slug: 1 }, { unique: true }),
      col.createIndex({ category: 1, createdAt: -1 }),
      col.createIndex({ isDiscount: 1, createdAt: -1 }),
      col.createIndex({ isFeatured: 1, createdAt: -1 }),
      col.createIndex({ createdAt: -1 }),
    ]);
    g._productsIndexed = true;
  }
  return col;
}

export function toProduct(d: Partial<ProductDoc> & { _id: string }): Product {
  return {
    _id: d._id,
    name: d.name ?? "",
    slug: { current: d.slug ?? "" },
    category: d.category ?? "",
    description: d.description ?? "",
    ...(typeof d.price === "number" ? { price: d.price } : {}),
    ...(d.priceLabel ? { priceLabel: d.priceLabel } : {}),
    ...(typeof d.discountValue === "number" ? { discountValue: d.discountValue } : {}),
    isDiscount: !!d.isDiscount,
    isFeatured: !!d.isFeatured,
    images: d.images ?? [],
    sizes: d.sizes ?? [],
    stock: d.stock ?? 0,
    createdAt: (d.createdAt ?? new Date(0)).toISOString(),
  };
}

// ---------- Storefront queries ----------
// For visitors who may not see prices, the price fields are excluded in the MongoDB projection,
// so they never even reach this server process (and can't leak through any output).
const HIDE_PRICES = { price: 0, discountValue: 0, priceLabel: 0 } as const;

export interface ListOptions {
  category?: string;
  onlyDiscount?: boolean;
  onlyFeatured?: boolean;
  limit?: number;
}

export async function listProducts(opts: ListOptions, showPrices: boolean): Promise<Product[]> {
  const filter: Filter<ProductDoc> = {};
  if (opts.category) filter.category = opts.category;
  if (opts.onlyDiscount) filter.isDiscount = true;
  if (opts.onlyFeatured) filter.isFeatured = true;
  const options: FindOptions = { sort: { createdAt: -1 }, ...(showPrices ? {} : { projection: HIDE_PRICES }) };
  if (opts.limit) options.limit = opts.limit;
  const docs = await (await products()).find(filter, options).toArray();
  return docs.map(toProduct);
}

export async function getProductBySlug(slug: string, showPrices: boolean): Promise<Product | null> {
  const doc = await (await products()).findOne({ slug }, showPrices ? {} : { projection: HIDE_PRICES });
  return doc ? toProduct(doc) : null;
}

/** Slugs and last-modified dates of all products, for the sitemap. Never includes prices. */
export async function listProductSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  const docs = await (await products())
    .find({}, { projection: { slug: 1, updatedAt: 1, createdAt: 1 }, sort: { createdAt: -1 } })
    .toArray();
  return docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt ?? d.createdAt ?? new Date() }));
}
