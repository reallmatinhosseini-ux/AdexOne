"use server";

import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function lookupUser(term: string) {
  await requireAdmin();
  const q = term.trim().replace(/^@/, "");
  if (!q) return null;
  const u = await prisma.user.findFirst({
    where: {
      OR: [
        { id: q },
        { handle: { equals: q, mode: "insensitive" } },
        { email: { equals: q, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, handle: true, email: true },
  });
  return u;
}
