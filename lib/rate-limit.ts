import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

// Attempt counters live in MongoDB (so limits survive restarts and work across instances).
// A TTL index deletes each record WINDOW_SECONDS after it was written.
const WINDOW_SECONDS = 15 * 60;

interface Attempt {
  key: string;
  at: Date;
}

const g = globalThis as unknown as { _attemptsIndexed?: boolean };

async function attempts() {
  const col = (await db()).collection<Attempt>("authAttempts");
  if (!g._attemptsIndexed) {
    await col.createIndex({ at: 1 }, { expireAfterSeconds: WINDOW_SECONDS });
    await col.createIndex({ key: 1, at: 1 });
    g._attemptsIndexed = true;
  }
  return col;
}

/**
 * Client IP. Behind a proxy (Vercel, nginx, Cloudflare) x-forwarded-for is set by the proxy;
 * without one it can be spoofed, so per-email limits are the main brute-force protection.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** True if any of the keys has reached its limit within the window. */
export async function isLimited(limits: { key: string; max: number }[]): Promise<boolean> {
  const col = await attempts();
  const since = new Date(Date.now() - WINDOW_SECONDS * 1000);
  const counts = await Promise.all(limits.map((l) => col.countDocuments({ key: l.key, at: { $gte: since } })));
  return counts.some((n, i) => n >= limits[i].max);
}

export async function recordAttempt(...keys: string[]) {
  const now = new Date();
  await (await attempts()).insertMany(keys.map((key) => ({ key, at: now })));
}

export async function clearAttempts(key: string) {
  await (await attempts()).deleteMany({ key });
}

export const RATE_LIMIT_MESSAGE = "Quá nhiều lần thử. Vui lòng thử lại sau 15 phút.";
