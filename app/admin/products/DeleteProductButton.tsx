"use client";
import { deleteProduct } from "./actions";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(e) => {
        if (!confirm(`Xoá sản phẩm “${name}”? Không thể hoàn tác.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-sale text-sale hover:bg-sale-light transition-colors">
        Xoá
      </button>
    </form>
  );
}
