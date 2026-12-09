import type { Metadata } from "next";
import Link from "next/link";
import { users, type UserDoc, type UserStatus } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { approveUser, rejectUser, resetToPending } from "./actions";

export const metadata: Metadata = { title: "Quản lý người dùng" };
export const dynamic = "force-dynamic";

const TABS: { value: UserStatus | "all"; label: string }[] = [
  { value: "pending", label: "Chờ duyệt" },
  { value: "approved", label: "Đã duyệt" },
  { value: "rejected", label: "Đã từ chối" },
  { value: "all", label: "Tất cả" },
];

const STATUS_LABEL: Record<UserStatus, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Đã từ chối",
};

const fmt = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const admin = await requireAdmin();
  const { status = "pending" } = await searchParams;
  const tab = TABS.find((t) => t.value === status)?.value ?? "pending";

  const col = await users();
  const [list, counts] = await Promise.all([
    col
      .find(tab === "all" ? {} : { status: tab }, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray() as Promise<Omit<UserDoc, "passwordHash">[]>,
    col.aggregate<{ _id: UserStatus; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
  ]);
  const count = (s: UserStatus | "all") =>
    s === "all" ? counts.reduce((a, c) => a + c.n, 0) : counts.find((c) => c._id === s)?.n ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10">
      <div className="mb-8 pb-6 border-b border-border">
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">Quản trị</p>
        <h1 className="text-3xl font-semibold tracking-tight">Quản lý người dùng</h1>
        <p className="text-sm text-muted mt-1">Đăng nhập với {admin.email}</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/admin/users?status=${t.value}`}
            className={`text-xs tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors ${
              t.value === tab
                ? "bg-text text-surface border-text"
                : "border-border text-muted hover:border-text hover:text-text"
            }`}
          >
            {t.label} ({count(t.value)})
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="border border-border bg-surface py-20 text-center text-sm text-muted">
          Không có người dùng nào.
        </div>
      ) : (
        <div className="border border-border bg-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-[0.15em] uppercase text-muted border-b border-border">
                <th className="px-4 py-3 font-normal">Họ tên</th>
                <th className="px-4 py-3 font-normal">Email</th>
                <th className="px-4 py-3 font-normal">Ngày đăng ký</th>
                <th className="px-4 py-3 font-normal">Trạng thái</th>
                <th className="px-4 py-3 font-normal text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const id = u._id.toString();
                const isAdmin = u.role === "admin";
                return (
                  <tr key={id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium">
                      {u.name}
                      {isAdmin && (
                        <span className="ml-2 text-[10px] tracking-[0.1em] uppercase border border-text px-1.5 py-0.5">
                          Admin
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{u.email}</td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">{fmt.format(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs ${
                          u.status === "approved" ? "text-text" : u.status === "rejected" ? "text-sale" : "text-muted"
                        }`}
                      >
                        {STATUS_LABEL[u.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!isAdmin && (
                        <div className="flex justify-end gap-2">
                          {u.status !== "approved" && (
                            <form action={approveUser}>
                              <input type="hidden" name="id" value={id} />
                              <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 bg-text text-surface hover:bg-muted transition-colors">
                                Duyệt
                              </button>
                            </form>
                          )}
                          {u.status !== "rejected" && (
                            <form action={rejectUser}>
                              <input type="hidden" name="id" value={id} />
                              <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-sale text-sale hover:bg-sale-light transition-colors">
                                {u.status === "approved" ? "Thu hồi" : "Từ chối"}
                              </button>
                            </form>
                          )}
                          {u.status !== "pending" && (
                            <form action={resetToPending}>
                              <input type="hidden" name="id" value={id} />
                              <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-border text-muted hover:border-text hover:text-text transition-colors">
                                Chờ duyệt
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
