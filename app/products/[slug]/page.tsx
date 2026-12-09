import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import type { Product } from "@/lib/types";
import ProductDetail from "./ProductDetail";
import { canSeePrices, forViewer, redactPrices } from "@/lib/catalog";
import { CATEGORY_LABELS } from "@/lib/types";
import { urlFor } from "@/lib/images";
import { SITE_URL, jsonLd, metaDescription } from "@/lib/site";

interface Props { params: Promise<{ slug: string }> }

// Prices depend on who is signed in, so this page must never be prerendered or cached as static HTML.
export const dynamic = "force-dynamic";

function categoryLabel(category: string): string | undefined {
  return CATEGORY_LABELS[category];
}

function seoDescription(p: Product): string {
  // Metadata is public (search engines, link previews), so prices are always removed here.
  const text = redactPrices(p.description)?.trim();
  const label = categoryLabel(p.category);
  const intro = `${p.name}${label ? ` – ${label.toLowerCase()} Hàn Quốc` : ""} chính hãng tại Jovies Korea.`;
  return metaDescription(text ? `${intro} ${text}` : `${intro} Thời trang Hàn Quốc nhập trực tiếp từ Seoul, giao hàng toàn quốc.`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug, false);
  if (!data) return { title: "Không tìm thấy sản phẩm", robots: { index: false } };
  const label = categoryLabel(data.category);
  const title = label ? `${data.name} – ${label} Hàn Quốc chính hãng` : `${data.name} – Hàng Hàn Quốc chính hãng`;
  const description = seoDescription(data);
  const path = `/products/${data.slug.current}`;
  const images = data.images.slice(0, 4).map((img) => ({
    url: urlFor(img).width(1200).height(1500).fit("crop").url(),
    width: 1200,
    height: 1500,
    alt: data.name,
  }));
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title, description, images, locale: "vi_VN" },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const showPrices = await canSeePrices();
  const data = await getProductBySlug(slug, showPrices);
  if (!data) notFound();
  const product: Product = forViewer(data, showPrices);

  const label = categoryLabel(product.category);
  const url = `${SITE_URL}/products/${product.slug.current}`;
  // No price/offer data on purpose: prices are only for signed-in users.
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: seoDescription(product),
      sku: product._id,
      url,
      image: product.images.slice(0, 6).map((img) => urlFor(img).width(1200).height(1500).fit("crop").url()),
      ...(label ? { category: `${label} Hàn Quốc` } : {}),
      countryOfOrigin: { "@type": "Country", name: "South Korea" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
        ...(label
          ? [{ "@type": "ListItem", position: 2, name: label, item: `${SITE_URL}/category/${product.category}` }]
          : []),
        { "@type": "ListItem", position: label ? 3 : 2, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <ProductDetail product={product} showPrices={showPrices} />
    </>
  );
}
