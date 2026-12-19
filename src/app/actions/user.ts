"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export type ProfileResult = { ok: boolean; error?: string } | null;

/** User deletes their OWN account (and all data via cascade), then logs out. */
export async function deleteOwnAccount() {
  const user = await requireUser();
  const { destroySession } = await import("@/lib/auth");
  await prisma.user.delete({ where: { id: user.id } }).catch(() => { throw new Error("Could not delete account."); });
  await destroySession();
  const { redirect } = await import("next/navigation");
  redirect("/register");
}

function clean(v: FormDataEntryValue | null, max: number): string | undefined {
  if (v == null) return undefined;
  const s = String(v).trim();
  if (!s) return undefined;        // empty → leave unchanged / clear
  return s.slice(0, max);          // clamp instead of rejecting (no crash on long input)
}

/**
 * Resilient profile update. Returns {ok|error} instead of throwing, so a
 * too-long headline or a bad handle shows an inline message rather than the
 * generic "Something went wrong" error page.
 */
export async function updateProfile(_prev: ProfileResult, formData: FormData): Promise<ProfileResult> {
  const user = await requireUser();

  const data: Record<string, string> = {};
  const name = clean(formData.get("name"), 80);
  const handleRaw = clean(formData.get("handle"), 30);
  const bio = clean(formData.get("bio"), 400);
  const country = clean(formData.get("country"), 60);
  const title = clean(formData.get("title"), 80);

  if (name !== undefined) {
    if (name.length < 2) return { ok: false, error: "Name must be at least 2 characters." };
    data.name = name;
  }
  if (bio !== undefined) data.bio = bio;
  if (country !== undefined) data.country = country;
  if (title !== undefined) data.title = title;

  // Social links — store the handle/path, strip @ and full URLs for consistency.
  const tg = clean(formData.get("telegram"), 120);
  const ig = clean(formData.get("instagram"), 120);
  if (formData.has("telegram")) data.telegram = (tg ?? "").replace(/^@/, "").replace(/^https?:\/\/(t\.me\/)?/i, "") || "";
  if (formData.has("instagram")) data.instagram = (ig ?? "").replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "") || "";

  // Images (data URLs produced client-side). Empty string clears them.
  if (formData.has("avatarUrl")) data.avatarUrl = clean(formData.get("avatarUrl"), 3_000_000) ?? "";
  if (formData.has("coverUrl")) data.coverUrl = clean(formData.get("coverUrl"), 3_000_000) ?? "";

  if (handleRaw !== undefined && handleRaw !== user.handle) {
    if (!/^[a-z0-9_]{2,30}$/i.test(handleRaw)) {
      return { ok: false, error: "Handle can only use letters, numbers and underscores (2–30 chars)." };
    }
    const taken = await prisma.user.findUnique({ where: { handle: handleRaw }, select: { id: true } });
    if (taken) return { ok: false, error: "That handle is already taken." };
    data.handle = handleRaw;
  }

  if (Object.keys(data).length === 0) return { ok: true };

  try {
    await prisma.user.update({ where: { id: user.id }, data });
  } catch {
    return { ok: false, error: "Couldn't save. Please try again." };
  }
  revalidatePath("/settings");
  revalidatePath(`/u/${data.handle ?? user.handle}`);
  return { ok: true };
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
