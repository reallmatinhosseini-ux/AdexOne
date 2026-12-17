"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const ProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  handle: z.string().min(2).max(30).regex(/^[a-z0-9_]+$/i, "Letters, numbers and underscores only.").optional(),
  bio: z.string().max(400).optional(),
  country: z.string().max(60).optional(),
  title: z.string().max(80).optional(),
  experience: z.string().max(40).optional(),
});

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const parsed = ProfileSchema.parse(Object.fromEntries(formData));
  // If changing handle, ensure uniqueness
  if (parsed.handle && parsed.handle !== user.handle) {
    const taken = await prisma.user.findUnique({ where: { handle: parsed.handle } });
    if (taken) throw new Error("That handle is already taken.");
  }
  await prisma.user.update({ where: { id: user.id }, data: parsed });
  revalidatePath("/settings");
  revalidatePath(`/u/${user.handle}`);
}

const PrivacySchema = z.object({
  visibility: z.enum(["PUBLIC", "PRIVATE"]),
  shareWinRate: z.coerce.boolean().optional(),
  shareReturn: z.coerce.boolean().optional(),
  sharePnl: z.coerce.boolean().optional(),
  shareHistory: z.coerce.boolean().optional(),
  shareAchievements: z.coerce.boolean().optional(),
  shareCommunity: z.coerce.boolean().optional(),
});

export async function updatePrivacy(formData: FormData) {
  const user = await requireUser();
  const data = PrivacySchema.parse({
    visibility: formData.get("visibility") ?? "PRIVATE",
    shareWinRate: formData.get("shareWinRate") === "on",
    shareReturn: formData.get("shareReturn") === "on",
    sharePnl: formData.get("sharePnl") === "on",
    shareHistory: formData.get("shareHistory") === "on",
    shareAchievements: formData.get("shareAchievements") === "on",
    shareCommunity: formData.get("shareCommunity") === "on",
  });
  await prisma.user.update({ where: { id: user.id }, data });
  revalidatePath("/settings");
}

const PasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters."),
});

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const parsed = PasswordSchema.parse(Object.fromEntries(formData));
  const { verifyPassword, hashPassword } = await import("@/lib/auth");
  if (!user.passwordHash) throw new Error("Account has no password set.");
  const ok = await verifyPassword(parsed.currentPassword, user.passwordHash);
  if (!ok) throw new Error("Current password is incorrect.");
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.newPassword) },
  });
}

export async function deleteAccount() {
  const user = await requireUser();
  await prisma.user.delete({ where: { id: user.id } });
  const { destroySession } = await import("@/lib/auth");
  await destroySession();
}
