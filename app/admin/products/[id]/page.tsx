import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { products } from "@/lib/products";
import { urlFor } from "@/lib/images";
import AdminHeader from "../../AdminHeader";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Sửa sản phẩm" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = await (await products()).findOne({ _id: decodeURIComponent(id) });
  if (!p) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      <AdminHeader active="products" title="Sửa sản phẩm" subtitle={p.name} />
      <ProductForm
        initial={{
          id: p._id,
          name: p.name,
          slug: p.slug,
          category: p.category,
          description: p.description,
          price: p.price ?? "",
          stock: p.stock,
          isDiscount: p.isDiscount,
          discountValue: p.discountValue ?? "",
          isFeatured: p.isFeatured,
          sizes: p.sizes,
          images: p.images.map((img) => ({
            ref: img.asset._ref,
            url: urlFor(img).width(240).height(300).fit("crop").url(),
          })),
        }}
      />
    </div>
  );
}
