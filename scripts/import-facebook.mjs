// Import products scraped from the Jovies Korea Facebook group into MongoDB.
// Photos go to the Sanity image CDN (same as the admin panel); MongoDB keeps only their references.
//
//   node --env-file=.env scripts/import-facebook.mjs <data.json> <images-dir>
//
// Images are expected as p<post>_<n>.jpg in <images-dir>.
// Products that already exist (same _id "fb-post-<post>" or same slug) are skipped.
import { createClient } from "@sanity/client";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const [dataFile, imagesDir] = process.argv.slice(2);
if (!dataFile || !imagesDir) throw new Error("Usage: node --env-file=.env scripts/import-facebook.mjs <data.json> <images-dir>");
for (const k of ["MONGODB_URI", "NEXT_PUBLIC_SANITY_PROJECT_ID", "SANITY_API_WRITE_TOKEN"]) {
  if (!process.env[k]) throw new Error(`Missing ${k} in .env`);
}

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-10-10",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

// Same as lib/slug.ts
function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

const items = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const mongo = await new MongoClient(process.env.MONGODB_URI).connect();
const col = mongo.db(process.env.MONGODB_DB || "jovies").collection("products");

try {
  const base = Date.now();
  for (const [i, p] of items.entries()) {
    // One post can hold several products (each with its own "id"); they share the post's photos.
    const _id = p.id ?? `fb-post-${p.post}`;
    const slug = slugify(p.name);
    if (await col.findOne({ $or: [{ _id }, { slug }] })) {
      console.log(`– ${_id} (${slug}) already exists, skipped`);
      continue;
    }

    const files = fs.readdirSync(imagesDir).filter((f) => f.startsWith(`p${p.post}_`)).sort();
    if (!files.length) throw new Error(`No images for post ${p.post} in ${imagesDir}`);
    const images = [];
    for (const [j, f] of files.entries()) {
      const asset = await sanity.assets.upload("image", fs.createReadStream(path.join(imagesDir, f)), {
        filename: `${slug}-${j}.jpg`,
        contentType: "image/jpeg",
      });
      images.push({ _key: randomUUID().slice(0, 12), asset: { _ref: asset._id, _type: "reference" } });
    }

    // First item in the file = newest Facebook post.
    const createdAt = new Date(base - i * 60_000);
    await col.insertOne({
      _id,
      name: p.name,
      slug,
      category: p.category,
      description: p.description,
      // Posts without a price get a priceLabel (e.g. "1.xxx.000₫") instead.
      ...(typeof p.price === "number" ? { price: p.price } : { priceLabel: p.priceLabel ?? "Liên hệ" }),
      isDiscount: !!p.discountValue,
      ...(p.discountValue ? { discountValue: p.discountValue } : {}),
      isFeatured: !!p.isFeatured,
      images,
      sizes: p.sizes,
      colors: p.colors ?? [],
      stock: 20,
      createdAt,
      updatedAt: createdAt,
    });
    console.log(`✓ ${_id} ${p.name} (${images.length} images)`);
  }
} finally {
  await mongo.close();
}
