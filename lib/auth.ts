import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { users } from "./db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "./session";

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(p: SessionPayload) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(p), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * The signed-in user, re-checked against the database: a user who was rejected, revoked
 * or deleted after logging in is treated as logged out even though their cookie is still valid.
 */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session || !ObjectId.isValid(session.sub)) return null;
  const user = await (await users()).findOne(
    { _id: new ObjectId(session.sub), status: "approved" },
    { projection: { passwordHash: 0 } }
  );
  return user;
}

/** Re-checks the database so a demoted/rejected admin loses access immediately. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session || !ObjectId.isValid(session.sub)) redirect("/login?next=/admin/users");
  const user = await (await users()).findOne({ _id: new ObjectId(session.sub) });
  if (!user || user.role !== "admin" || user.status !== "approved") redirect("/");
  return user;
}
