"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/types";

const SIZE_LABELS: Record<string, string> = { "ONE SIZE": "Freesize", SMALL: "Nhỏ", LARGE: "To" };

function sizeLabel(size: string): string {
  return SIZE_LABELS[size] ?? size;
}

export default function CartDrawer() {
  const { state, dispatch, totalItems, totalPrice, canSeePrices } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <>
      {/* Overlay */}
      {state.isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[80] transition-opacity"
          onClick={() => dispatch({ type: "CLOSE_CART" })}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-[100dvh] w-full max-w-sm bg-surface z-[90] flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out ${
          state.isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-muted" />
            <span className="text-sm font-semibold tracking-wide uppercase">
              Giỏ hàng {totalItems > 0 && <span className="text-subtle font-normal">({totalItems})</span>}
            </span>
          </div>
          <button
            onClick={() => dispatch({ type: "CLOSE_CART" })}
            aria-label="Đóng giỏ hàng"
            className="text-muted hover:text-text transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {!canSeePrices ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag size={40} className="text-border" />
              <div>
                <p className="text-sm font-medium text-text mb-1">Đăng nhập để mua hàng</p>
                <p className="text-xs text-muted">Giá sản phẩm chỉ hiển thị cho thành viên đã được duyệt</p>
              </div>
              <Link
                href="/login"
                onClick={() => dispatch({ type: "CLOSE_CART" })}
                className="mt-2 text-xs tracking-widest uppercase bg-text text-surface px-5 py-2.5 hover:bg-muted transition-colors"
              >
                Đăng nhập
              </Link>
            </div>
          ) : state.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag size={40} className="text-border" />
              <div>
                <p className="text-sm font-medium text-text mb-1">Giỏ hàng của bạn đang trống</p>
                <p className="text-xs text-muted">Thêm sản phẩm để bắt đầu mua sắm nhé</p>
              </div>
              <button
                onClick={() => dispatch({ type: "CLOSE_CART" })}
                className="mt-2 text-xs tracking-widest uppercase border-b border-text pb-0.5 hover:text-muted hover:border-muted transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            state.items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex gap-4">
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => dispatch({ type: "CLOSE_CART" })}
                  className="flex-shrink-0 w-20 h-24 bg-border overflow-hidden"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={80}
                    height={96}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => dispatch({ type: "CLOSE_CART" })}
                      className="text-sm font-medium text-text hover:text-muted transition-colors line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted mt-0.5">Size: {sizeLabel(item.size)}</p>
                    {item.originalPrice && item.originalPrice !== item.price && (
                      <p className="text-xs text-subtle line-through">{formatPrice(item.originalPrice)}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 border border-border">
                      <button
                        onClick={() =>
                          dispatch({
                            type: "UPDATE_QUANTITY",
                            productId: item.productId,
                            size: item.size,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="w-7 h-7 flex items-center justify-center text-muted hover:text-text transition-colors"
                        aria-label="Giảm số lượng"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs w-4 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() =>
                          dispatch({
                            type: "UPDATE_QUANTITY",
                            productId: item.productId,
                            size: item.size,
                            quantity: item.quantity + 1,
                          })
                        }
                        className="w-7 h-7 flex items-center justify-center text-muted hover:text-text transition-colors"
                        aria-label="Tăng số lượng"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      <button
                        onClick={() =>
                          dispatch({ type: "REMOVE_ITEM", productId: item.productId, size: item.size })
                        }
                        className="text-subtle hover:text-sale transition-colors ml-1"
                        aria-label="Xóa sản phẩm"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {state.items.length > 0 && (
          <div className="border-t border-border px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Tạm tính</span>
              <span className="text-sm font-semibold">{formatPrice(totalPrice)}</span>
            </div>
            <p className="text-xs text-subtle">Phí vận chuyển sẽ được tính khi thanh toán</p>
            <button className="w-full bg-text text-surface py-3.5 text-sm font-semibold tracking-widest uppercase hover:bg-muted transition-colors">
              Thanh toán
            </button>
            <button
              onClick={() => dispatch({ type: "CLOSE_CART" })}
              className="w-full border border-border py-3 text-xs tracking-widest uppercase text-muted hover:text-text hover:border-text transition-colors"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
