import Link from "next/link";

export function AuthCard({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-md mx-auto px-4 sm:px-5 py-8 sm:py-16">
      <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">
        <Link href="/" className="hover:text-text transition-colors">Jovies Korea</Link>
        {" / "}
        {title}
      </p>
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      <div className="mt-6 sm:mt-8 bg-surface border border-border p-5 sm:p-8">{children}</div>
      <p className="mt-6 text-sm text-muted text-center">{footer}</p>
    </div>
  );
}

export function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-[0.15em] uppercase text-muted">{label}</span>
      <input
        {...props}
        className="mt-1.5 w-full border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-text transition-colors"
      />
    </label>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-text text-surface text-xs tracking-[0.15em] uppercase py-3 hover:bg-muted transition-colors disabled:opacity-60"
    >
      {pending ? "Đang xử lý…" : children}
    </button>
  );
}

export function Notice({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`text-sm px-3 py-2.5 border ${
        kind === "error" ? "bg-sale-light border-sale/30 text-sale" : "bg-bg border-border text-text"
      }`}
    >
      {children}
    </p>
  );
}
