"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { saveProduct, type ProductFormState } from "./actions";
import { CATEGORY_LABELS, SIZE_OPTIONS, formatPrice, salePrice } from "@/lib/types";
import { slugify } from "@/lib/slug";

export interface ProductFormValues {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number | "";
  stock: number;
  isDiscount: boolean;
  discountValue: number | "";
  isFeatured: boolean;
  sizes: string[];
  images: { ref: string; url: string }[];
}

const inputCls =
  "mt-1.5 w-full border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-text transition-colors";
const labelCls = "text-[10px] tracking-[0.15em] uppercase text-muted";

export default function ProductForm({ initial }: { initial: ProductFormValues }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const isNew = !initial.id;

  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [price, setPrice] = useState<string>(String(initial.price));
  const [isDiscount, setIsDiscount] = useState(initial.isDiscount);
  const [discount, setDiscount] = useState<string>(String(initial.discountValue));
  const [images, setImages] = useState(initial.images);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => newPreviews.forEach(URL.revokeObjectURL), [newPreviews]);

  const priceNum = Number(price);
  const discountNum = Number(discount);
  const preview =
    price && Number.isFinite(priceNum)
      ? isDiscount && discountNum >= 1 && discountNum <= 99
        ? `${formatPrice(salePrice(priceNum, discountNum))} (giá gốc ${formatPrice(priceNum)})`
        : formatPrice(priceNum)
      : null;

  function move(i: number, dir: -1 | 1) {
    setImages((imgs) => {
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return imgs;
      const next = [...imgs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  return (
    <form action={action} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="keepImages" value={JSON.stringify(images.map((i) => i.ref))} />

      <div className="lg:col-span-2 space-y-5 bg-surface border border-border p-6">
        {state.error && (
          <p role="alert" className="text-sm px-3 py-2.5 border bg-sale-light border-sale/30 text-sale">
            {state.error}
          </p>
        )}

        <label className="block">
          <span className={labelCls}>Tên sản phẩm *</span>
          <input
            name="name"
            required
            minLength={2}
            maxLength={200}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className={labelCls}>Đường dẫn (slug)</span>
          <div className="flex items-center mt-1.5">
            <span className="text-sm text-subtle border border-r-0 border-border px-3 py-2.5 bg-bg">/products/</span>
            <input
              name="slug"
              value={slug}
              maxLength={96}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              className="w-full border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-text transition-colors"
            />
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="block">
            <span className={labelCls}>Danh mục *</span>
            <select name="category" required defaultValue={initial.category} className={inputCls}>
              <option value="" disabled>
                — Chọn danh mục —
              </option>
              {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className={labelCls}>Mô tả</span>
          <textarea name="description" rows={5} maxLength={5000} defaultValue={initial.description} className={inputCls} />
        </label>

        <fieldset>
          <legend className={labelCls}>Kích cỡ</legend>
          <div className="flex flex-wrap gap-2 mt-2">
            {SIZE_OPTIONS.map((s) => (
              <label
                key={s.value}
                className="text-xs border border-border px-3 py-2 cursor-pointer has-[:checked]:bg-text has-[:checked]:text-surface has-[:checked]:border-text"
              >
                <input type="checkbox" name="sizes" value={s.value} defaultChecked={initial.sizes.includes(s.value)} className="sr-only" />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Images */}
        <div>
          <p className={labelCls}>Ảnh sản phẩm * (ảnh đầu tiên là ảnh chính)</p>
          <div className="flex flex-wrap gap-3 mt-2">
            {images.map((img, i) => (
              <div key={img.ref} className="relative w-24 h-30 bg-border overflow-hidden group" style={{ height: 120 }}>
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((all) => all.filter((x) => x.ref !== img.ref))}
                  className="absolute top-1 right-1 bg-surface/90 p-0.5 hover:bg-surface"
                  aria-label="Xoá ảnh"
                >
                  <X size={14} />
                </button>
                <div className="absolute bottom-1 left-1 right-1 flex justify-between">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="bg-surface/90 text-xs px-1.5 disabled:opacity-30" aria-label="Sang trái">
                    ‹
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="bg-surface/90 text-xs px-1.5 disabled:opacity-30" aria-label="Sang phải">
                    ›
                  </button>
                </div>
              </div>
            ))}
            {newPreviews.map((url) => (
              <div key={url} className="relative w-24 bg-border overflow-hidden outline-2 outline-dashed outline-muted" style={{ height: 120 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" />
                <span className="absolute bottom-1 left-1 bg-surface/90 text-[10px] px-1">Mới</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-3">
            <input
              ref={fileRef}
              type="file"
              name="newImages"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => setNewPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))}
              className="text-xs"
            />
            {newPreviews.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (fileRef.current) fileRef.current.value = "";
                  setNewPreviews([]);
                }}
                className="text-xs text-muted underline"
              >
                Bỏ ảnh mới
              </button>
            )}
          </div>
          <p className="text-[11px] text-subtle mt-1">JPG, PNG, WEBP hoặc AVIF, tối đa 8 MB mỗi ảnh, tối đa 10 ảnh.</p>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-5">
        <div className="bg-surface border border-border p-6 space-y-5">
          <label className="block">
            <span className={labelCls}>Giá (VND) *</span>
            <input
              name="price"
              required
              inputMode="numeric"
              pattern="\d+"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
              className={inputCls}
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isDiscount" checked={isDiscount} onChange={(e) => setIsDiscount(e.target.checked)} />
            Đang giảm giá
          </label>
          {isDiscount && (
            <label className="block">
              <span className={labelCls}>Giảm (%) *</span>
              <input
                name="discountValue"
                type="number"
                min={1}
                max={99}
                step="0.1"
                required
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className={inputCls}
              />
            </label>
          )}
          {preview && <p className="text-xs text-muted">Khách thấy: <span className="text-text font-medium">{preview}</span></p>}

          <label className="block">
            <span className={labelCls}>Tồn kho</span>
            <input name="stock" type="number" min={0} step={1} defaultValue={initial.stock} className={inputCls} />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isFeatured" defaultChecked={initial.isFeatured} />
            Nổi bật (hiện ở trang chủ)
          </label>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-text text-surface text-xs tracking-[0.15em] uppercase py-3.5 hover:bg-muted transition-colors disabled:opacity-60"
        >
          {pending ? "Đang lưu…" : isNew ? "Thêm sản phẩm" : "Lưu thay đổi"}
        </button>
        <Link href="/admin/products" className="flex items-center justify-center gap-1.5 text-xs text-muted hover:text-text">
          <ArrowLeft size={12} /> Quay lại danh sách
        </Link>
      </div>
    </form>
  );
}
