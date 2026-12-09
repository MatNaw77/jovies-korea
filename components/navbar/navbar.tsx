"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Menu, X, ShoppingBag, Search, User, LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { useCart } from "@/lib/cart-context";
import { CATEGORY_LABELS } from "@/lib/types";

const NAV_LINKS = [
  { label: "Hàng mới về", href: "/products?sort=newest" },
  { label: "Tất cả sản phẩm", href: "/products" },
  { label: "Sale", href: "/sale" },
];

const CATEGORY_LINKS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  label,
  href: `/category/${value}`,
}));

export interface NavUser {
  name: string;
  role: "admin" | "customer";
}

export default function Navbar({ user, logo }: { user: NavUser | null; logo: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalItems, dispatch } = useCart();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-surface transition-shadow duration-300 ${
        scrolled ? "shadow-[0_1px_0_0_var(--color-border)]" : "border-b border-border"
      }`}
    >
      <div className="relative max-w-7xl mx-auto px-5 lg:px-10 h-16 flex items-center justify-between gap-6">
        {/* Mobile menu toggle */}
        <button
          className="lg:hidden text-text hover:text-muted transition-colors"
          onClick={() => setMenuOpen(true)}
          aria-label="Mở menu"
        >
          <Menu size={22} />
        </button>

        {/* Logo: centered on the screen on phones/tablets, left-aligned next to the nav on desktop */}
        <Link
          href="/"
          aria-label="Jovies Korea"
          className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 flex items-center gap-2.5 text-base font-semibold tracking-[0.18em] uppercase text-text hover:text-muted transition-colors whitespace-nowrap"
        >
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
          )}
          <span className={logo ? "hidden sm:inline" : ""}>Jovies Korea</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm tracking-wide text-muted hover:text-text transition-colors pb-0.5 border-b border-transparent hover:border-text ${
                link.href === "/sale" ? "text-sale font-medium hover:text-sale hover:border-sale" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right icons */}
        <div className="flex items-center gap-1">
          <button
            className="flex h-9 w-9 items-center justify-center text-muted hover:text-text transition-colors"
            aria-label="Tìm kiếm"
          >
            <Search size={20} />
          </button>
          {user ? (
            <div className="hidden lg:flex items-center gap-1">
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex h-9 w-9 items-center justify-center text-muted hover:text-text transition-colors"
                  aria-label="Quản trị"
                  title="Quản trị"
                >
                  <ShieldCheck size={20} />
                </Link>
              )}
              <span className="px-1.5 text-sm leading-none text-muted max-w-32 truncate" title={user.name}>
                {user.name}
              </span>
              <form action={logoutAction} className="flex">
                <button className="flex h-9 w-9 items-center justify-center text-muted hover:text-text transition-colors" aria-label="Đăng xuất" title="Đăng xuất">
                  <LogOut size={20} />
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex h-9 w-9 items-center justify-center text-muted hover:text-text transition-colors"
              aria-label="Đăng nhập"
              title="Đăng nhập"
            >
              <User size={20} />
            </Link>
          )}
          <button
            className="relative flex h-9 w-9 items-center justify-center text-muted hover:text-text transition-colors"
            aria-label="Giỏ hàng"
            onClick={() => dispatch({ type: "OPEN_CART" })}
          >
            <ShoppingBag size={20} />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-text text-surface text-[10px] font-medium flex items-center justify-center leading-none">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mounted &&
        createPortal(
          <>
            {menuOpen && (
              <div
                className="fixed inset-0 bg-black/40 z-[60] transition-opacity"
                onClick={() => setMenuOpen(false)}
              />
            )}
            <div
              className={`fixed top-0 left-0 h-[100dvh] w-72 max-w-[85vw] bg-surface z-[70] flex flex-col transform transition-transform duration-300 ease-in-out ${
                menuOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                <span className="text-sm font-semibold tracking-[0.18em] uppercase">Menu</span>
                <button onClick={() => setMenuOpen(false)} aria-label="Đóng menu">
                  <X size={20} className="text-muted hover:text-text transition-colors" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="border-b border-border px-6 py-4 bg-bg">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-subtle mb-3">Tài khoản</p>
                  {user ? (
                    <ul className="space-y-1">
                      <li className="py-2 text-sm text-text">{user.name}</li>
                      {user.role === "admin" && (
                        <li>
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="block py-2 text-sm text-muted hover:text-text transition-colors"
                          >
                            Quản trị
                          </Link>
                        </li>
                      )}
                      <li>
                        <form action={logoutAction}>
                          <button className="block py-2 text-sm text-muted hover:text-text transition-colors">
                            Đăng xuất
                          </button>
                        </form>
                      </li>
                    </ul>
                  ) : (
                    <ul className="space-y-1">
                      <li>
                        <Link href="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-text hover:text-muted transition-colors">
                          Đăng nhập
                        </Link>
                      </li>
                      <li>
                        <Link href="/register" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-muted hover:text-text transition-colors">
                          Đăng ký
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
                <div className="px-6 py-4">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-subtle mb-3">Mua sắm</p>
                  <ul className="space-y-1">
                    {NAV_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className={`block py-2 text-sm tracking-wide transition-colors ${
                            link.href === "/sale"
                              ? "text-sale font-medium"
                              : "text-text hover:text-muted"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-border px-6 py-4">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-subtle mb-3">Danh mục</p>
                  <ul className="space-y-1">
                    {CATEGORY_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className="block py-2 text-sm text-muted hover:text-text transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>,
          document.body
        )}
    </header>
  );
}
