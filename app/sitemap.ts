import type { MetadataRoute } from "next";
import { listProductSlugs } from "@/lib/products";
import { CATEGORY_LABELS } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

// Rebuilt at most once an hour so new products show up for Google without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/sale`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    ...Object.keys(CATEGORY_LABELS).map((c) => ({
      url: `${SITE_URL}/category/${c}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];

  let productPages: MetadataRoute.Sitemap = [];
  try {
    productPages = (await listProductSlugs()).map((p) => ({
      url: `${SITE_URL}/products/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (err) {
    // Database unreachable (e.g. during build): still serve the static part of the sitemap.
    console.error("sitemap: could not load products", err);
  }

  return [...staticPages, ...productPages];
}
