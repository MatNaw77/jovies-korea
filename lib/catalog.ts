import "server-only";
import { getCurrentUser } from "./auth";
import type { Product } from "./types";

/**
 * Prices are only for approved, signed-in users.
 *
 * Every page that loads products MUST pass them through `forViewer` before rendering or
 * handing them to a client component: anything given to a client component is serialized
 * into the page payload, so stripping must happen here on the server, not in the UI.
 */
export async function canSeePrices(): Promise<boolean> {
  return (await getCurrentUser()) !== null;
}

const HIDDEN = "•••";

// Amounts written into free text, e.g. "930.000₫", "+50.000đ", "99000đ", "350k", "hơn 2 triệu", "1,2tr".
const MONEY_RE =
  /\+?\d+(?:[.,\s]\d{3})*(?:[.,]\d+)?\s?(?:₫|đồng|đ|vnđ|vnd|nghìn|ngàn|triệu|tr|k)(?![\p{L}\d])/giu;

/** Removes money amounts from descriptions (product texts imported from Facebook contain prices). */
export function redactPrices(text: string): string;
export function redactPrices(text: string | undefined): string | undefined;
export function redactPrices(text: string | undefined) {
  return text?.replace(MONEY_RE, HIDDEN);
}

function strip<T extends Product>(p: T): T {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { price, discountValue, priceLabel, ...rest } = p;
  return { ...rest, description: redactPrices(p.description) } as T;
}

export function forViewer<T extends Product>(products: T[], showPrices: boolean): T[];
export function forViewer<T extends Product>(product: T, showPrices: boolean): T;
export function forViewer<T extends Product>(data: T | T[], showPrices: boolean): T | T[] {
  if (showPrices) return data;
  return Array.isArray(data) ? data.map(strip) : strip(data);
}
