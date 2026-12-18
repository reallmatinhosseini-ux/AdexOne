"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { PlanTier } from "@prisma/client";

/**
 * Gifted trial access is a *separate* table from Subscription / Invoice /
 * Payment, so paid billing records are never modified by admin gifts. The
 * effective user tier is computed in lib/plan.ts, which combines ACTIVE
 * subscriptions with ACTIVE+unexpired gifts and takes the higher of the two.
 */

function addDuration(from: Date, unit: "days" | "weeks" | "months", amount: number) {
  const d = new Date(from.getTime());
  if (unit === "days") d.setUTCDate(d.getUTCDate() + amount);
  else if (unit === "weeks") d.setUTCDate(d.getUTCDate() + amount * 7);
  else d.setUTCMonth(d.getUTCMonth() + amount);
  return d;
}

const GrantSchema = z.object({
  userId: z.string().min(1),
  amount: z.coerce.number().int().min(1).max(3650),
  unit: z.enum(["days", "weeks", "months"]),
  tier: z.enum(["STARTER", "PRO", "ELITE"]).default("PRO"),
  reason: z.string().max(200).optional().or(z.literal("").transform(() => undefined)),
  note: z.string().max(500).optional().or(z.literal("").transform(() => undefined)),
});

export async function grantGift(formData: FormData) {
  const admin = await requireAdmin();
  const input = GrantSchema.parse(Object.fromEntries(formData));
  const target = await prisma.user.findUnique({ where: { id: input.userId }, select: { id: true, name: true } });
  if (!target) throw new Error("User not found.");

  const now = new Date();
  const expiresAt = addDuration(now, input.unit, input.amount);
  const durationDays = Math.ceil((expiresAt.getTime() - now.getTime()) / 86_400_000);

  let gift;
  try {
    gift = await prisma.giftedAccess.create({
    data: {
      userId: target.id,
      grantedById: admin.id,
      tier: input.tier as PlanTier,
      durationDays,
      startAt: now,
      expiresAt,
      status: "ACTIVE",
      reason: input.reason,
      note: input.note,
    },
  });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // Most common cause in prod: table not migrated yet.
    if (/does not exist|relation|no such table/i.test(msg)) {
      throw new Error("Gift table missing — run `npx prisma db push` once against the production DB.");
    }
    throw e;
  }

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "GIFT_GRANT",
      target: target.id,
      meta: { giftId: gift.id, tier: input.tier, amount: input.amount, unit: input.unit, reason: input.reason ?? null },
    },
  });

  revalidatePath("/admin/gifts");
  revalidatePath("/admin/users");
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  return gift;
}

const ExtendSchema = z.object({
  giftId: z.string().min(1),
  amount: z.coerce.number().int().min(1).max(3650),
  unit: z.enum(["days", "weeks", "months"]),
});

export async function extendGift(formData: FormData) {
  const admin = await requireAdmin();
  const { giftId, amount, unit } = ExtendSchema.parse(Object.fromEntries(formData));
  const current = await prisma.giftedAccess.findUnique({ where: { id: giftId } });
  if (!current) throw new Error("Gift not found.");
  // Extend from the later of now or current expiresAt, so an already-expired
  // gift that gets extended starts fresh, and an active one is pushed further out.
  const base = current.expiresAt.getTime() > Date.now() ? current.expiresAt : new Date();
  const newExpires = addDuration(base, unit, amount);
  const newDays = Math.ceil((newExpires.getTime() - current.startAt.getTime()) / 86_400_000);

  const g = await prisma.giftedAccess.update({
    where: { id: giftId },
    data: {
      expiresAt: newExpires,
      durationDays: newDays,
      status: "ACTIVE",
      revokedAt: null,
      revokedById: null,
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "GIFT_EXTEND",
      target: current.userId,
      meta: { giftId, amount, unit, newExpires: newExpires.toISOString() },
    },
  });
  revalidatePath("/admin/gifts");
  revalidatePath("/admin/users");
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  return g;
}

export async function revokeGift(giftId: string, reason?: string) {
  const admin = await requireAdmin();
  const current = await prisma.giftedAccess.findUnique({ where: { id: giftId } });
  if (!current) throw new Error("Gift not found.");
  await prisma.giftedAccess.update({
    where: { id: giftId },
    data: {
      status: "REVOKED",
      revokedAt: new Date(),
      revokedById: admin.id,
      note: reason ? `${current.note ? current.note + "\n\n" : ""}Revoked: ${reason}` : current.note,
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "GIFT_REVOKE",
      target: current.userId,
      meta: { giftId, reason: reason ?? null },
    },
  });
  revalidatePath("/admin/gifts");
  revalidatePath("/admin/users");
  revalidatePath("/dashboard");
  revalidatePath("/settings");
}

const ModifySchema = z.object({
  giftId: z.string().min(1),
  tier: z.enum(["STARTER", "PRO", "ELITE"]),
  note: z.string().max(500).optional().or(z.literal("").transform(() => undefined)),
});

export async function modifyGift(formData: FormData) {
  const admin = await requireAdmin();
  const { giftId, tier, note } = ModifySchema.parse(Object.fromEntries(formData));
  const current = await prisma.giftedAccess.findUnique({ where: { id: giftId } });
  if (!current) throw new Error("Gift not found.");
  const g = await prisma.giftedAccess.update({
    where: { id: giftId },
    data: { tier: tier as PlanTier, note: note ?? current.note },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "GIFT_MODIFY",
      target: current.userId,
      meta: { giftId, tier, note: note ?? null },
    },
  });
  revalidatePath("/admin/gifts");
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  return g;
}
