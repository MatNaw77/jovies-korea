"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MongoServerError } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { products, type ProductDoc } from "@/lib/products";
import { CATEGORY_LABELS, SIZE_OPTIONS, type SanityImage } from "@/lib/types";
import { uploadImage } from "@/lib/image-upload";
import { slugify } from "@/lib/slug";

export interface ProductFormState {
  error?: string;
}

const MAX_FILES = 10;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const SANITY_IMAGE_REF = /^image-[a-f0-9]+-\d+x\d+-(jpg|png|webp|avif|gif)$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const intOrNaN = (v: string) => (/^\d+$/.test(v) ? Number(v) : NaN);

async function uploadImages(files: File[]): Promise<SanityImage[]> {
  const out: SanityImage[] = [];
  for (const file of files) {
    const ref = await uploadImage(Buffer.from(await file.arrayBuffer()), file.name.slice(0, 100), file.type);
    out.push({ _key: randomUUID().slice(0, 12), asset: { _ref: ref, _type: "reference" } });
  }
  return out;
}

export async function saveProduct(_: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const id = str(form, "id"); // empty = new product
  const name = str(form, "name");
  const slug = str(form, "slug") || slugify(name);
  const category = str(form, "category");
  const description = str(form, "description");
  const price = intOrNaN(str(form, "price"));
  const stock = intOrNaN(str(form, "stock") || "0");
  const isDiscount = form.get("isDiscount") === "on";
  const discountValue = Number(str(form, "discountValue"));
  const isFeatured = form.get("isFeatured") === "on";
  const sizes = form.getAll("sizes").map(String);

  // Existing images to keep, in order (JSON list of Sanity asset refs).
  let keepRefs: string[] = [];
  try {
    keepRefs = JSON.parse(str(form, "keepImages") || "[]");
  } catch {
    return { error: "Dữ liệu ảnh không hợp lệ." };
  }
  const newFiles = form.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);

  if (name.length < 2 || name.length > 200) return { error: "Tên sản phẩm phải có từ 2 đến 200 ký tự." };
  if (!SLUG_RE.test(slug) || slug.length > 96) return { error: "Đường dẫn (slug) chỉ gồm chữ thường, số và dấu gạch ngang." };
  if (!(category in CATEGORY_LABELS)) return { error: "Vui lòng chọn danh mục." };
  if (description.length > 5000) return { error: "Mô tả tối đa 5000 ký tự." };
  if (!Number.isSafeInteger(price) || price > 1_000_000_000) return { error: "Giá phải là số nguyên (VND)." };
  if (!Number.isSafeInteger(stock) || stock > 1_000_000) return { error: "Tồn kho phải là số nguyên ≥ 0." };
  if (isDiscount && !(discountValue >= 1 && discountValue <= 99)) return { error: "Giảm giá phải từ 1 đến 99%." };
  const validSizes = new Set(SIZE_OPTIONS.map((s) => s.value));
  if (sizes.some((s) => !validSizes.has(s))) return { error: "Kích cỡ không hợp lệ." };
  if (!Array.isArray(keepRefs) || keepRefs.some((r) => typeof r !== "string" || !SANITY_IMAGE_REF.test(r)))
    return { error: "Dữ liệu ảnh không hợp lệ." };
  if (keepRefs.length + newFiles.length === 0) return { error: "Cần ít nhất 1 ảnh sản phẩm." };
  if (keepRefs.length + newFiles.length > MAX_FILES) return { error: `Tối đa ${MAX_FILES} ảnh.` };
  for (const f of newFiles) {
    if (!IMAGE_TYPES.has(f.type)) return { error: `"${f.name}" không phải ảnh JPG, PNG, WEBP hoặc AVIF.` };
    if (f.size > MAX_FILE_BYTES) return { error: `"${f.name}" lớn hơn 8 MB.` };
  }

  const col = await products();
  const existing = id ? await col.findOne({ _id: id }) : null;
  if (id && !existing) return { error: "Sản phẩm không tồn tại (có thể đã bị xoá)." };
  if (await col.findOne({ slug, _id: { $ne: id || "" } })) return { error: `Đường dẫn "${slug}" đã được dùng cho sản phẩm khác.` };

  let uploaded: SanityImage[];
  try {
    uploaded = await uploadImages(newFiles);
  } catch (e) {
    console.error("Image upload failed", e);
    return { error: "Tải ảnh lên thất bại. Vui lòng thử lại." };
  }
  const keptImages = keepRefs.map((ref) => existing?.images.find((i) => i.asset._ref === ref) ?? {
    _key: randomUUID().slice(0, 12),
    asset: { _ref: ref, _type: "reference" },
  });

  const now = new Date();
  const fields: Omit<ProductDoc, "_id" | "createdAt"> = {
    name,
    slug,
    category,
    description,
    price,
    isDiscount,
    ...(isDiscount ? { discountValue: Math.round(discountValue * 10) / 10 } : {}),
    isFeatured,
    images: [...keptImages, ...uploaded],
    sizes: SIZE_OPTIONS.map((s) => s.value).filter((v) => sizes.includes(v)),
    colors: existing?.colors ?? [],
    stock,
    updatedAt: now,
  };

  try {
    if (existing) {
      await col.updateOne(
        { _id: id },
        { $set: fields, $unset: { gender: "", priceLabel: "", ...(isDiscount ? {} : { discountValue: "" }) } }
      );
    } else {
      await col.insertOne({ _id: randomUUID(), ...fields, createdAt: now });
    }
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) return { error: `Đường dẫn "${slug}" đã được dùng.` };
    throw e;
  }

  revalidatePath("/", "layout");
  redirect(`/admin/products?saved=${encodeURIComponent(name)}`);
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (id) await (await products()).deleteOne({ _id: id });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}
