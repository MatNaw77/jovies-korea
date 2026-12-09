import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/types";

const SHOP_LINKS = [
  { label: "Hàng mới về", href: "/products?sort=newest" },
  { label: "Tất cả sản phẩm", href: "/products" },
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

const headingCls = "text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40 mb-3 lg:mb-4";
const linkCls = "text-xs text-white/60 hover:text-white transition-colors";

export default function Footer({ logo }: { logo: string | null }) {
  return (
    <footer className="bg-text text-surface mt-12 lg:mt-20">
      <div className="max-w-7xl mx-auto px-5 lg:px-10 pt-10 pb-6 lg:py-16">
        {/* Mobile: brand, then Shop | Info side by side, then categories as a compact wrapped list.
            Desktop: four columns. */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 lg:gap-10 pb-8 lg:pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-3 lg:mb-4">
              {logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
              )}
              <p className="text-sm font-semibold tracking-[0.2em] uppercase">Jovies Korea</p>
            </div>
            <p className="text-xs leading-5 lg:leading-6 text-white/50 max-w-xs">
              Thời trang Hàn Quốc tuyển chọn từ Seoul — tối giản, hiện đại và chính hãng.
              <span className="hidden lg:inline">
                {" "}Mỗi món đồ đều được chọn lọc vì chất lượng, sự thoải mái và phong cách dễ mặc.
              </span>
            </p>
            <div className="flex gap-4 mt-4 lg:mt-6">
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
            <p className={headingCls}>Mua sắm</p>
            <ul className="space-y-2 lg:space-y-2.5">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories: last and full width on mobile, a normal column on desktop */}
          <div className="col-span-2 order-last lg:col-span-1 lg:order-none">
            <p className={headingCls}>Danh mục</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-y-2.5">
              {CATEGORY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <p className={headingCls}>Thông tin</p>
            <ul className="space-y-2 lg:space-y-2.5">
              {INFO_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={linkCls}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-5 lg:pt-8 flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-3 text-white/30 text-[11px] sm:text-xs">
          <p>© {new Date().getFullYear()} Jovies Korea. Bảo lưu mọi quyền.</p>
          <p className="tracking-wider">Phong cách đậm chất Seoul</p>
        </div>
      </div>
    </footer>
  );
}
