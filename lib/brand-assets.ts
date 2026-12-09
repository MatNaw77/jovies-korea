import "server-only";
import { readdirSync } from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const IMAGE_RE = /\.(jpe?g|png|webp|avif)$/i;

function list(dir: string): string[] {
  try {
    return readdirSync(path.join(PUBLIC_DIR, dir)).filter((f) => IMAGE_RE.test(f));
  } catch {
    return [];
  }
}

/** Banner photos dropped into public/hero/ (sorted by file name); falls back to the stock banners. */
export function heroImages(): string[] {
  const files = list("hero").sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return files.length ? files.map((f) => `/hero/${f}`) : ["/banner1.avif", "/banner2.avif", "/banner3.avif"];
}

/** public/logo.(png|jpg|webp|avif) if present, else null (text wordmark is used). */
export function logoSrc(): string | null {
  const f = list("").find((n) => /^logo\./i.test(n));
  return f ? `/${f}` : null;
}
