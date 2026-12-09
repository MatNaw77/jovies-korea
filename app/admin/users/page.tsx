import type { Metadata } from "next";
import Link from "next/link";
import { users, type UserDoc, type UserStatus } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { approveUser, rejectUser, resetToPending } from "./actions";
import AdminHeader from "../AdminHeader";
import ScrollRow from "@/components/ScrollRow";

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

const STATUS_CLS: Record<UserStatus, string> = {
  pending: "text-muted",
  approved: "text-text",
  rejected: "text-sale",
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
    <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-10 py-6 sm:py-10">
      <AdminHeader active="users" title="Người dùng" subtitle={`Đăng nhập với ${admin.email}`} />

      <ScrollRow className="mb-4 sm:mb-6">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/admin/users?status=${t.value}`}
            aria-current={t.value === tab ? "page" : undefined}
            className={`flex-shrink-0 whitespace-nowrap text-xs tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors ${
              t.value === tab
                ? "bg-text text-surface border-text"
                : "border-border text-muted hover:border-text hover:text-text"
            }`}
          >
            {t.label} ({count(t.value)})
          </Link>
        ))}
      </ScrollRow>

      {list.length === 0 ? (
        <div className="border border-border bg-surface py-20 text-center text-sm text-muted">
          Không có người dùng nào.
        </div>
      ) : (
        <>
        {/* Phones: one card per user, actions always visible */}
        <ul className="sm:hidden border border-border bg-surface divide-y divide-border">
          {list.map((u) => {
            const id = u._id.toString();
            const isAdmin = u.role === "admin";
            return (
              <li key={id} className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {u.name}
                      {isAdmin && (
                        <span className="ml-2 text-[10px] tracking-[0.1em] uppercase border border-text px-1.5 py-0.5">Admin</span>
                      )}
                    </p>
                    <p className="text-xs text-muted break-all">{u.email}</p>
                    <p className="text-[11px] text-subtle mt-0.5">{fmt.format(u.createdAt)}</p>
                  </div>
                  <span className={`text-xs whitespace-nowrap ${STATUS_CLS[u.status]}`}>{STATUS_LABEL[u.status]}</span>
                </div>
                {!isAdmin && <UserActions id={id} status={u.status} className="mt-3" />}
              </li>
            );
          })}
        </ul>

        <div className="hidden sm:block border border-border bg-surface overflow-x-auto">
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
                      <span className={`text-xs ${STATUS_CLS[u.status]}`}>
                        {STATUS_LABEL[u.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!isAdmin && <UserActions id={id} status={u.status} className="justify-end" />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}

function UserActions({ id, status, className = "" }: { id: string; status: UserStatus; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {status !== "approved" && (
        <form action={approveUser}>
          <input type="hidden" name="id" value={id} />
          <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 bg-text text-surface hover:bg-muted transition-colors">
            Duyệt
          </button>
        </form>
      )}
      {status !== "rejected" && (
        <form action={rejectUser}>
          <input type="hidden" name="id" value={id} />
          <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-sale text-sale hover:bg-sale-light transition-colors">
            {status === "approved" ? "Thu hồi" : "Từ chối"}
          </button>
        </form>
      )}
      {status !== "pending" && (
        <form action={resetToPending}>
          <input type="hidden" name="id" value={id} />
          <button className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border border-border text-muted hover:border-text hover:text-text transition-colors">
            Chờ duyệt
          </button>
        </form>
      )}
    </div>
  );
}
