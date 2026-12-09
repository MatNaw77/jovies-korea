"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { MongoServerError } from "mongodb";
import { users, normalizeEmail } from "@/lib/db";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth";
import { clientIp, isLimited, recordAttempt, clearAttempts, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export interface FormState {
  error?: string;
  success?: string;
}

let DUMMY_HASH: string | undefined;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 80;
const MAX_EMAIL = 254;
// bcrypt only uses the first 72 bytes; reject longer input instead of silently truncating it.
const MAX_PASSWORD_BYTES = 72;

const byteLength = (s: string) => new TextEncoder().encode(s).length;

/** Same-site relative path only: rejects "//evil.com", "/\evil.com" and anything absolute. */
function safeNext(next: string): string | null {
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  try {
    const url = new URL(next, "http://localhost");
    return url.origin === "http://localhost" ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") ?? "").trim();
  const email = normalizeEmail(String(form.get("email") ?? ""));
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (name.length < 2 || name.length > MAX_NAME) return { error: `Họ tên phải có từ 2 đến ${MAX_NAME} ký tự.` };
  if (email.length > MAX_EMAIL || !EMAIL_RE.test(email)) return { error: "Email không hợp lệ." };
  if (password.length < 8) return { error: "Mật khẩu phải có ít nhất 8 ký tự." };
  if (byteLength(password) > MAX_PASSWORD_BYTES) return { error: "Mật khẩu quá dài (tối đa 72 ký tự)." };
  if (password !== confirm) return { error: "Mật khẩu nhập lại không khớp." };

  const ipKey = `register:ip:${await clientIp()}`;
  if (await isLimited([{ key: ipKey, max: 5 }])) return { error: RATE_LIMIT_MESSAGE };
  await recordAttempt(ipKey);

  try {
    await (await users()).insertOne({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "customer",
      status: "pending",
      createdAt: new Date(),
    } as never);
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) return { error: "Email này đã được đăng ký." };
    throw e;
  }

  return {
    success: "Đăng ký thành công! Tài khoản của bạn đang chờ quản trị viên xác nhận. Bạn có thể đăng nhập sau khi được duyệt.",
  };
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = normalizeEmail(String(form.get("email") ?? "")).slice(0, MAX_EMAIL);
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "");

  // 5 failed attempts per account and 20 per IP within 15 minutes.
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${await clientIp()}`;
  if (await isLimited([{ key: emailKey, max: 5 }, { key: ipKey, max: 20 }])) return { error: RATE_LIMIT_MESSAGE };

  const user = await (await users()).findOne({ email });
  // Compare even when the user is missing so response time doesn't reveal which emails exist.
  const ok =
    byteLength(password) <= MAX_PASSWORD_BYTES &&
    (await bcrypt.compare(password, user?.passwordHash ?? (DUMMY_HASH ??= await bcrypt.hash("dummy", 12))));
  if (!user || !ok) {
    await recordAttempt(emailKey, ipKey);
    return { error: "Email hoặc mật khẩu không đúng." };
  }
  await clearAttempts(emailKey);

  if (user.status === "pending") return { error: "Tài khoản của bạn đang chờ quản trị viên xác nhận." };
  if (user.status === "rejected") return { error: "Tài khoản của bạn đã bị từ chối. Vui lòng liên hệ cửa hàng." };

  await setSessionCookie({ sub: user._id.toString(), name: user.name, email: user.email, role: user.role });
  revalidatePath("/", "layout");
  redirect(safeNext(next) ?? (user.role === "admin" ? "/admin/users" : "/"));
}

export async function logoutAction() {
  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}
