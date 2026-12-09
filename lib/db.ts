import "server-only";
import { MongoClient, type Collection, type ObjectId } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";

export type UserRole = "admin" | "customer";
export type UserStatus = "pending" | "approved" | "rejected";

export interface UserDoc {
  _id: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "jovies";
if (!uri) throw new Error("Missing MONGODB_URI in .env");

// Reuse one client across hot reloads in dev and across invocations on Vercel.
const g = globalThis as unknown as { _mongo?: Promise<MongoClient>; _usersIndexed?: boolean };
const clientPromise = (g._mongo ??= (() => {
  const client = new MongoClient(uri, { appName: "jovies-korea", maxIdleTimeMS: 5000 });
  // On Vercel (Fluid compute) close idle pooled connections before the function is suspended.
  attachDatabasePool(client);
  return client.connect();
})());

export async function db() {
  return (await clientPromise).db(dbName);
}

export async function users(): Promise<Collection<UserDoc>> {
  const col = (await db()).collection<UserDoc>("users");
  if (!g._usersIndexed) {
    await col.createIndex({ email: 1 }, { unique: true });
    g._usersIndexed = true;
  }
  return col;
}

export const normalizeEmail = (e: string) => e.trim().toLowerCase();
