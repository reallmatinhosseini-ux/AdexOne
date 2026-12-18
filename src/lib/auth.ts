import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { env } from "./env";
import type { Role } from "@prisma/client";

/* ============================================================
   Server-side session management.
   Opaque-token cookie backed by the Session table in Postgres.
   Rotates on every login; invalidated on logout.
   ============================================================ */

const COOKIE = "adex_session";
const DAYS = 30;

function makeToken() {
  return randomBytes(32).toString("hex");
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

/** Create a new DB-backed session and set the cookie. */
export async function createSession(userId: string, meta?: { ip?: string; ua?: string }) {
  const token = makeToken();
  const expiresAt = new Date(Date.now() + DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({
    data: { userId, token, expiresAt, ipAddress: meta?.ip, userAgent: meta?.ua },
  });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

/** Read the current session (and user) from the cookie.
 *  Memoized per-request via React's cache() so calling it from the layout,
 *  middleware tap, and page handler only hits the DB once. */
export const getSession = cache(async () => {
  if (env.demo) return null;
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });
    if (!session) return null;
    if (session.expiresAt < new Date()) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }
    return session;
  } catch {
    return null;
  }
});

/** Guard. Clears any stale session cookie, then redirects to /login so the
 *  middleware's "signed-in? go to /dashboard" rule won't bounce us back.
 *  (A stale cookie whose Session row was deleted is the classic infinite-
 *  redirect trap.) */
export async function requireUser() {
  if (env.demo) throw new Error("DEMO_MODE");
  const s = await getSession();
  if (!s) {
    const jar = await cookies();
    if (jar.get(COOKIE)) jar.delete(COOKIE);
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
  return s!.user;
}

export async function requireAdmin() {
  if (env.demo) throw new Error("DEMO_MODE");
  const u = await requireUser();
  if (u.role !== ("ADMIN" as Role)) {
    const { redirect } = await import("next/navigation");
    redirect("/dashboard");
  }
  return u;
}

/** End the current session. */
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } }).catch(() => {});
  }
  jar.delete(COOKIE);
}
