import Link from "next/link";

const TABS = [
  { key: "products", label: "Sản phẩm", href: "/admin/products" },
  { key: "users", label: "Người dùng", href: "/admin/users" },
] as const;

export default function AdminHeader({
  active,
  title,
  subtitle,
  action,
}: {
  active: (typeof TABS)[number]["key"];
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 sm:mb-8 pb-4 sm:pb-6 border-b border-border">
      <nav className="flex gap-6 mb-4 sm:mb-6 text-xs tracking-[0.15em] uppercase">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`pb-1 border-b transition-colors ${
              t.key === active ? "text-text border-text" : "text-muted border-transparent hover:text-text"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Quản trị</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted mt-1 truncate">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}
