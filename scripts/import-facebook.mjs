// Import products scraped from the Jovies Korea Facebook group into Sanity.
// Usage: node --env-file=.env scripts/import-facebook.mjs <images-dir>
// Images are expected as p<post>_<n>.jpg in <images-dir>.
// Needs SANITY_API_WRITE_TOKEN (Editor token) in .env. Re-running replaces the same documents.
import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";

const imagesDir = process.argv[2];
if (!imagesDir) throw new Error("Usage: node --env-file=.env scripts/import-facebook.mjs <images-dir>");
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!token) throw new Error("Missing SANITY_API_WRITE_TOKEN in .env");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2025-10-10",
  token,
  useCdn: false,
});

const products = JSON.parse(fs.readFileSync(new URL("./facebook-products.json", import.meta.url), "utf8"));

function slugify(s) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const now = Date.now();
for (const [i, p] of products.entries()) {
  const files = fs
    .readdirSync(imagesDir)
    .filter((f) => f.startsWith(`p${p.post}_`))
    .sort();
  const images = [];
  for (const [j, f] of files.entries()) {
    const asset = await client.assets.upload("image", fs.createReadStream(path.join(imagesDir, f)), {
      filename: `${slugify(p.name)}-${j}.jpg`,
    });
    images.push({ _type: "image", _key: `img${j}`, asset: { _type: "reference", _ref: asset._id } });
  }

  const doc = {
    _id: `fb-post-${p.post}`,
    _type: "product",
    name: p.name,
    slug: { _type: "slug", current: slugify(p.name) },
    category: p.category,
    gender: "women",
    description: p.description,
    colors: p.colors,
    price: p.price,
    images,
    sizes: p.sizes,
    stock: 20,
    isFeatured: p.isFeatured,
    isDiscount: !!p.discountValue,
    ...(p.discountValue ? { discountValue: p.discountValue } : {}),
    // newest Facebook post first
    createdAt: new Date(now - i * 60_000).toISOString(),
  };
  await client.createOrReplace(doc);
  console.log(`✓ ${doc._id} ${p.name} (${images.length} images)`);
}
