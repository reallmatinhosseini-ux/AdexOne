"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

/* ---------- Follows ---------- */

export async function followUser(targetId: string) {
  const user = await requireUser();
  if (user.id === targetId) throw new Error("Can't follow yourself.");
  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true, handle: true } });
  if (!target) throw new Error("User not found.");
  // findFirst + create instead of upsert (upsert needs a WebSocket on Vercel/Neon).
  const existing = await prisma.follow.findFirst({
    where: { followerId: user.id, followingId: targetId },
    select: { followerId: true },
  });
  if (!existing) {
    await prisma.follow.create({ data: { followerId: user.id, followingId: targetId } });
  }
  revalidatePath(`/u/${target.handle}`);
  revalidatePath("/discover");
}

export async function unfollowUser(targetId: string) {
  const user = await requireUser();
  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { handle: true } });
  await prisma.follow.deleteMany({ where: { followerId: user.id, followingId: targetId } });
  if (target) revalidatePath(`/u/${target.handle}`);
  revalidatePath("/discover");
}

/* ---------- Discover / search ----------
   Search by handle, name, or user id. Public users only. */

const SearchSchema = z.object({
  q: z.string().trim().min(1).max(60),
  take: z.number().int().min(1).max(50).default(20),
});

export async function searchUsers(input: { q: string; take?: number }) {
  await requireUser();
  const { q, take } = SearchSchema.parse(input);
  const normalized = q.replace(/^@/, "");
  return prisma.user.findMany({
    where: {
      AND: [
        { visibility: "PUBLIC" },
        {
          OR: [
            { id: normalized },
            { handle: { contains: normalized, mode: "insensitive" } },
            { name: { contains: normalized, mode: "insensitive" } },
          ],
        },
      ],
    },
    select: {
      id: true, handle: true, name: true, avatarUrl: true, country: true,
      title: true, bio: true,
      _count: { select: { followers: true, trades: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}

/** Suggested traders: public users (not me, not already followed), ranked by followers. */
export async function suggestedTraders(take = 24) {
  const me = await requireUser();
  const followed = await prisma.follow.findMany({
    where: { followerId: me.id },
    select: { followingId: true },
  });
  const excluded = new Set<string>([me.id, ...followed.map((f) => f.followingId)]);
  return prisma.user.findMany({
    where: {
      visibility: "PUBLIC",
      id: { notIn: Array.from(excluded) },
    },
    select: {
      id: true, handle: true, name: true, avatarUrl: true, country: true,
      title: true, bio: true,
      _count: { select: { followers: true, trades: true } },
    },
    orderBy: [{ followers: { _count: "desc" } }, { createdAt: "desc" }],
    take,
  });
}

export async function isFollowing(targetId: string): Promise<boolean> {
  const me = await requireUser();
  if (me.id === targetId) return false;
  const row = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: me.id, followingId: targetId } },
  });
  return !!row;
}
