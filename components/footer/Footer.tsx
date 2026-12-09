import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/types";

const SHOP_LINKS = [
  { label: "Hàng mới về", href: "/products?sort=newest" },
  { label: "Nữ", href: "/products?gender=women" },
  { label: "Nam", href: "/products?gender=men" },
  { label: "Đang giảm giá", href: "/sale" },
];

const CATEGORY_LINKS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  label,
  href: `/category/${value}`,
}));

const INFO_LINKS = [
  { label: "Về chúng tôi", href: "#" },
  { label: "Hướng dẫn chọn size", href: "#" },
  { label: "Vận chuyển & Đổi trả", href: "#" },
  { label: "Liên hệ", href: "#" },
];

export default function Footer() {
  return (
    <footer className="bg-text text-surface mt-20">
      <div className="max-w-7xl mx-auto px-5 lg:px-10 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-semibold tracking-[0.2em] uppercase mb-4">Jovies Korea</p>
            <p className="text-xs leading-6 text-white/50 max-w-xs">
              Thời trang Hàn Quốc tuyển chọn từ Seoul — tối giản, hiện đại và chính hãng. Mỗi
              món đồ đều được chọn lọc vì chất lượng, sự thoải mái và phong cách dễ mặc.
            </p>
            <div className="flex gap-4 mt-6">
              {["Instagram", "Pinterest", "TikTok"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="text-[11px] tracking-wider text-white/40 hover:text-white/80 transition-colors uppercase"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40 mb-4">
              Mua sắm
            </p>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-white/60 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40 mb-4">
              Danh mục
            </p>
            <ul className="space-y-2.5">
              {CATEGORY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-white/60 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40 mb-4">
              Thông tin
            </p>
            <ul className="space-y-2.5">
              {INFO_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-xs text-white/60 hover:text-white transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-white/30 text-xs">
          <p>© {new Date().getFullYear()} Jovies Korea. Bảo lưu mọi quyền.</p>
          <p className="tracking-wider">Phong cách đậm chất Seoul</p>
        </div>
      </div>
    </footer>
  );
}
