"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { processTransaction, activateSubscriptionForInvoice } from "@/lib/payments/matcher";
import { pollAllWallets } from "@/lib/payments/monitor";

/* Trigger a manual reconciliation pass. */
export async function triggerPaymentSync() {
  const admin = await requireAdmin();
  const result = await pollAllWallets();
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "ADMIN_PAYMENT_SYNC", meta: { result } },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/payments");
  return result;
}

/** Manually resolve an exception as admin. */
export async function resolveException(id: string, note?: string) {
  const admin = await requireAdmin();
  const exc = await prisma.paymentException.update({
    where: { id },
    data: { status: "RESOLVED", resolvedBy: admin.id, resolvedAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "EXCEPTION_RESOLVED", target: id, meta: { note } },
  });
  revalidatePath("/admin/payments");
  return exc;
}

/** Manually force-activate a subscription from an invoice (use with care). */
export async function forceActivateInvoice(invoiceId: string) {
  const admin = await requireAdmin();
  await activateSubscriptionForInvoice(invoiceId);
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "ADMIN_FORCE_ACTIVATE", target: invoiceId },
  });
  revalidatePath("/admin/payments");
}

/** Attach an orphan tx to an invoice (manual rescue). */
export async function reattachTransaction(txId: string, invoiceId: string) {
  const admin = await requireAdmin();
  const tx = await prisma.paymentTransaction.update({
    where: { id: txId },
    data: { invoiceId, matchStatus: "MATCHED" },
  });
  await processTransaction({
    txHash: tx.txHash,
    network: tx.network,
    toAddress: tx.toAddress,
    fromAddress: tx.fromAddress ?? undefined,
    amount: tx.amount.toString(),
    tokenSymbol: tx.tokenSymbol,
    confirmations: Math.max(tx.confirmations, 1),
    raw: tx.raw,
  }).catch(() => {});
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "ADMIN_TX_REATTACH", target: txId, meta: { invoiceId } },
  });
  revalidatePath("/admin/payments");
}

/** Admin: toggle user role. */
export async function setUserRole(userId: string, role: "USER" | "ADMIN") {
  const admin = await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { role } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "USER_ROLE_CHANGE", target: userId, meta: { role } },
  });
  revalidatePath("/admin/users");
}

/** Admin: assign/edit/revoke recognition badges + VIP/featured status. */
export async function setUserBadges(input: {
  userId: string;
  verifiedBadge?: boolean;
  featured?: boolean;
  badgeLabel?: string | null;
  badgeStyle?: string | null;
}) {
  const admin = await requireAdmin();
  const data: Record<string, unknown> = {};
  if (input.verifiedBadge !== undefined) data.verifiedBadge = input.verifiedBadge;
  if (input.featured !== undefined) data.featured = input.featured;
  if (input.badgeLabel !== undefined) data.badgeLabel = input.badgeLabel?.trim() || null;
  if (input.badgeStyle !== undefined) data.badgeStyle = input.badgeStyle || null;
  await prisma.user.update({ where: { id: input.userId }, data });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "USER_BADGE_UPDATE", target: input.userId, meta: input as object },
  }).catch(() => {});
  revalidatePath("/admin/users");
  revalidatePath("/discover");
}

/** Admin: permanently delete a user and all their data (cascades). */
export async function deleteUser(userId: string) {
  const admin = await requireAdmin();
  if (userId === admin.id) throw new Error("You can't delete your own admin account.");
  const target = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
  if (!target) throw new Error("User not found.");
  // Cascades remove the user's trades, accounts, sessions, follows, gifts, etc.
  await prisma.user.delete({ where: { id: userId } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "USER_DELETE", target: userId, meta: { email: target.email, name: target.name } },
  }).catch(() => {});
  revalidatePath("/admin/users");
}

/** Admin: upsert a receiving wallet for a network. */
export async function upsertReceivingWallet(input: { network: "TRC20" | "ERC20" | "BEP20"; address: string; label?: string; active?: boolean }) {
  const admin = await requireAdmin();
  const existingW = await prisma.receivingWallet.findUnique({ where: { network: input.network } });
  const w = existingW
    ? await prisma.receivingWallet.update({ where: { network: input.network }, data: { address: input.address, label: input.label, active: input.active ?? true } })
    : await prisma.receivingWallet.create({ data: { network: input.network, address: input.address, label: input.label, active: input.active ?? true } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "WALLET_UPSERT", target: w.id, meta: input },
  });
  revalidatePath("/admin/payments");
  return w;
}
