import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import AdminHeader from "../../AdminHeader";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      <AdminHeader active="products" title="Thêm sản phẩm" />
      <ProductForm
        initial={{
          id: "",
          name: "",
          slug: "",
          category: "",
          description: "",
          price: "",
          stock: 0,
          isDiscount: false,
          discountValue: "",
          isFeatured: false,
          sizes: [],
          images: [],
        }}
      />
    </div>
  );
}
