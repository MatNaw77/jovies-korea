import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { products } from "@/lib/products";
import { CATEGORY_LABELS, formatPrice, salePrice } from "@/lib/types";
import { urlFor } from "@/lib/images";
import AdminHeader from "../AdminHeader";
import DeleteProductButton from "./DeleteProductButton";

export const metadata: Metadata = { title: "Quản lý sản phẩm" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { q = "", saved } = await searchParams;
  const query = q.trim().slice(0, 100);

  const filter = query
    ? { name: { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }
    : {};
  const list = await (await products()).find(filter).sort({ createdAt: -1 }).toArray();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      <AdminHeader
        active="products"
        title="Sản phẩm"
        subtitle={`${list.length} sản phẩm`}
        action={
          <Link
            href="/admin/products/new"
            className="text-xs tracking-[0.15em] uppercase bg-text text-surface px-4 py-2.5 hover:bg-muted transition-colors"
          >
            + Thêm sản phẩm
          </Link>
        }
      />

      {saved && (
        <p role="status" className="mb-6 text-sm px-3 py-2.5 border border-border bg-surface">
          Đã lưu “{saved}”.
        </p>
      )}

      <form className="mb-4 sm:mb-6">
        <input
          name="q"
          defaultValue={query}
          placeholder="Tìm theo tên…"
          className="w-full sm:w-80 border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-text transition-colors"
        />
      </form>

      {list.length === 0 ? (
        <div className="border border-border bg-surface py-20 text-center text-sm text-muted">
          Không có sản phẩm nào.
        </div>
      ) : (
        <>
        {/* Phones: one card per product, actions always visible */}
        <ul className="sm:hidden border border-border bg-surface divide-y divide-border">
          {list.map((p) => {
            const thumb = p.images[0] ? urlFor(p.images[0]).width(128).height(160).fit("crop").url() : null;
            const final = p.isDiscount && p.discountValue ? salePrice(p.price ?? 0, p.discountValue) : null;
            return (
              <li key={p._id} className="flex gap-3 p-3">
                <div className="relative w-16 flex-shrink-0 bg-border overflow-hidden" style={{ height: 80 }}>
                  {thumb && <Image src={thumb} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug line-clamp-2">{p.name}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {CATEGORY_LABELS[p.category] ?? p.category} · Kho: <span className={p.stock === 0 ? "text-sale" : ""}>{p.stock}</span>
                  </p>
                  <p className="text-sm mt-1">
                    {final ? (
                      <>
                        <span className="text-sale font-medium">{formatPrice(final)}</span>{" "}
                        <span className="text-xs text-subtle line-through">{formatPrice(p.price ?? 0)}</span>
                      </>
                    ) : (
                      typeof p.price === "number" ? formatPrice(p.price) : (p.priceLabel ?? "Chưa có giá")
                    )}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Link
                      href={`/admin/products/${encodeURIComponent(p._id)}`}
                      className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 bg-text text-surface"
                    >
                      Sửa
                    </Link>
                    <DeleteProductButton id={p._id} name={p.name} />
                    {p.isFeatured && <span className="ml-auto text-[10px] border border-text px-1.5 py-0.5">Nổi bật</span>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="hidden sm:block border border-border bg-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-[0.15em] uppercase text-muted border-b border-border">
                <th className="px-4 py-3 font-normal">Sản phẩm</th>
                <th className="px-4 py-3 font-normal">Danh mục</th>
                <th className="px-4 py-3 font-normal">Giá</th>
                <th className="px-4 py-3 font-normal">Tồn kho</th>
                <th className="px-4 py-3 font-normal">Nhãn</th>
                <th className="px-4 py-3 font-normal text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const thumb = p.images[0] ? urlFor(p.images[0]).width(96).height(120).fit("crop").url() : null;
                const final = p.isDiscount && p.discountValue ? salePrice(p.price ?? 0, p.discountValue) : null;
                return (
                  <tr key={p._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-15 bg-border flex-shrink-0 overflow-hidden" style={{ height: 60 }}>
                          {thumb && <Image src={thumb} alt="" fill sizes="48px" className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-64">{p.name}</p>
                          <Link href={`/products/${p.slug}`} className="text-xs text-muted hover:text-text">
                            /products/{p.slug}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">{CATEGORY_LABELS[p.category] ?? p.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {final ? (
                        <>
                          <span className="text-sale font-medium">{formatPrice(final)}</span>{" "}
                          <span className="text-xs text-subtle line-through">{formatPrice(p.price ?? 0)}</span>
                        </>
                      ) : (
                        typeof p.price === "number" ? formatPrice(p.price) : (p.priceLabel ?? "Chưa có giá")
                      )}
                    </td>
                    <td className={`px-4 py-3 ${p.stock === 0 ? "text-sale" : "text-muted"}`}>{p.stock}</td>
                    <td className="px-4 py-3 text-xs space-x-1 whitespace-nowrap">
                      {p.isDiscount && <span className="border border-sale text-sale px-1.5 py-0.5">-{p.discountValue}%</span>}
                      {p.isFeatured && <span className="border border-text px-1.5 py-0.5">Nổi bật</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${encodeURIComponent(p._id)}`}
                          className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 bg-text text-surface hover:bg-muted transition-colors"
                        >
                          Sửa
                        </Link>
                        <DeleteProductButton id={p._id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
