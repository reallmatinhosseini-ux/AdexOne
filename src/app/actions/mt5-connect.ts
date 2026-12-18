"use server";

import { z } from "zod";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

/**
 * MT5 connection management — all free, no plan gate.
 * A "connection" is a TradingAccount row that holds:
 *   - broker/server/login (metadata the EA posts on first sync)
 *   - syncToken: 48-char random bearer the EA attaches to every POST
 * On first successful sync via /api/mt5/sync the account flips verified=true.
 */

function newToken() {
  return randomBytes(24).toString("hex"); // 48 chars
}

const CreateSchema = z.object({
  label: z.string().min(1).max(40).optional().or(z.literal("").transform(() => undefined)),
});

export async function createMt5Connection(formData?: FormData) {
  const user = await requireUser();
  const input = formData ? CreateSchema.parse(Object.fromEntries(formData)) : {};
  const label = input.label ?? "MT5 account";
  const now = new Date();
  const acc = await prisma.tradingAccount.create({
    data: {
      userId: user.id,
      broker: label,
      platform: "MT5",
      login: "pending",
      kind: "LIVE",
      status: "DISCONNECTED",
      verified: false,
      syncToken: newToken(),
      syncTokenAt: now,
    },
  });
  revalidatePath("/accounts");
  revalidatePath("/accounts/mt5");
  return acc;
}

export async function rotateSyncToken(accountId: string) {
  const user = await requireUser();
  const acc = await prisma.tradingAccount.findFirst({ where: { id: accountId, userId: user.id } });
  if (!acc) throw new Error("Not found");
  const updated = await prisma.tradingAccount.update({
    where: { id: accountId },
    data: { syncToken: newToken(), syncTokenAt: new Date() },
  });
  revalidatePath("/accounts/mt5");
  return updated.syncToken;
}

export async function disconnectMt5(accountId: string) {
  const user = await requireUser();
  const acc = await prisma.tradingAccount.findFirst({ where: { id: accountId, userId: user.id } });
  if (!acc) throw new Error("Not found");
  await prisma.tradingAccount.update({
    where: { id: accountId },
    data: {
      status: "DISCONNECTED",
      verified: false,
      syncToken: null,
      syncTokenAt: null,
    },
  });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "MT5_DISCONNECT", target: accountId },
  }).catch(() => {});
  revalidatePath("/accounts");
  revalidatePath("/accounts/mt5");
}
