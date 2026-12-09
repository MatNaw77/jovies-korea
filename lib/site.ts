// Public site settings used for SEO (canonical URLs, sitemap, structured data).

// Canonical URLs, sitemap and structured data always point at the production domain,
// so preview deployments (*.vercel.app) never compete with it in Google.
const PRODUCTION_URL = "https://jovies-korea.shop";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  return (explicit || PRODUCTION_URL).replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Jovies Korea";

export const SITE_TITLE = "Jovies Korea – Quần áo Hàn Quốc chính hãng, thời trang Hàn Quốc";
export const SITE_DESCRIPTION =
  "Jovies Korea – hàng order Hàn Quốc chính hãng, Hà Nội / Seoul. Quần áo Hàn Quốc: áo, váy, quần, áo khoác, túi xách, giày nhập từ Seoul, giao toàn quốc.";

export const SITE_KEYWORDS = [
  "quần áo Hàn Quốc",
  "thời trang Hàn Quốc",
  "quần áo Hàn Quốc chính hãng",
  "đồ Hàn Quốc",
  "shop quần áo Hàn Quốc",
  "hàng Hàn Quốc",
  "order quần áo Hàn Quốc",
  "hàng order Hàn Quốc",
  "quần áo Hàn Quốc Hà Nội",
  "thời trang nữ Hàn Quốc",
  "thời trang nam Hàn Quốc",
  "streetwear Hàn Quốc",
];

/** Short SEO descriptions per category, written for Vietnamese search queries. */
export const CATEGORY_SEO: Record<string, string> = {
  tops: "Áo Hàn Quốc chính hãng – áo kiểu, áo sơ mi, áo croptop phong cách Seoul cho nam và nữ.",
  knitwear: "Áo len Hàn Quốc chính hãng – cardigan, áo len dệt kim mềm mại, ấm áp chuẩn style Hàn.",
  "t-shirts": "Áo thun Hàn Quốc chính hãng – áo phông form rộng, oversize, basic dễ phối đồ.",
  hoodies: "Áo hoodie Hàn Quốc chính hãng – hoodie form rộng, nỉ dày dặn, phong cách streetwear Seoul.",
  sweatshirts: "Áo nỉ Hàn Quốc chính hãng – sweater, áo nỉ form rộng trẻ trung chuẩn Hàn.",
  jackets: "Áo khoác Hàn Quốc chính hãng – blazer, áo khoác dù, jacket, măng tô phong cách Seoul.",
  dresses: "Váy liền Hàn Quốc chính hãng – đầm Hàn Quốc nữ tính, thanh lịch cho đi làm và dạo phố.",
  skirts: "Chân váy Hàn Quốc chính hãng – chân váy xếp ly, chân váy dài, chân váy chữ A style Hàn.",
  "long-pants": "Quần dài Hàn Quốc chính hãng – quần ống rộng, quần jean, quần tây phong cách Seoul.",
  "short-pants": "Quần short Hàn Quốc chính hãng – quần đùi, quần short nam nữ trẻ trung chuẩn Hàn.",
  sets: "Set đồ Hàn Quốc chính hãng – bộ đồ phối sẵn đồng bộ, thời trang Hàn Quốc dễ mặc.",
  bags: "Túi xách Hàn Quốc chính hãng – túi đeo chéo, túi tote, balo phong cách Hàn Quốc.",
  shoes: "Giày Hàn Quốc chính hãng – sneaker, giày búp bê, boots thời trang Hàn Quốc.",
  accessories: "Phụ kiện Hàn Quốc chính hãng – mũ, kẹp tóc, khăn, trang sức thời trang Hàn.",
};

/** Plain-text meta description: collapses whitespace and cuts at ~160 characters on a word boundary. */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length) + "…";
}

/** Serializes JSON-LD safely for embedding in a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
