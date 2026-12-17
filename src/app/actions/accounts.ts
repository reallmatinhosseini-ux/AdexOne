"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const AccountSchema = z.object({
  broker: z.string().min(2).max(60),
  platform: z.enum(["MT4", "MT5", "CTRADER", "BINANCE", "MANUAL"]),
  login: z.string().min(1).max(60),
  kind: z.enum(["LIVE", "DEMO", "FUNDED"]).default("LIVE"),
  currency: z.string().default("USD"),
  leverage: z.string().optional(),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PRIVATE"),
});

export async function createTradingAccount(formData: FormData) {
  const user = await requireUser();
  const data = AccountSchema.parse(Object.fromEntries(formData));
  const account = await prisma.tradingAccount.create({
    data: { ...data, userId: user.id },
  });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "ACCOUNT_CONNECTED", target: account.id, meta: { broker: data.broker, platform: data.platform } },
  });
  revalidatePath("/accounts");
  return account;
}

export async function updateAccountVisibility(accountId: string, visibility: "PUBLIC" | "PRIVATE") {
  const user = await requireUser();
  const acc = await prisma.tradingAccount.findFirst({ where: { id: accountId, userId: user.id } });
  if (!acc) throw new Error("Not found");
  await prisma.tradingAccount.update({ where: { id: accountId }, data: { visibility } });
  revalidatePath("/accounts");
}

export async function disconnectAccount(accountId: string) {
  const user = await requireUser();
  const acc = await prisma.tradingAccount.findFirst({ where: { id: accountId, userId: user.id } });
  if (!acc) throw new Error("Not found");
  await prisma.tradingAccount.delete({ where: { id: accountId } });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "ACCOUNT_DISCONNECTED", target: accountId },
  });
  revalidatePath("/accounts");
}

/**
 * Trigger a manual sync of a broker account.
 * Real broker integration (MT4/MT5 bridge, cTrader OpenAPI, Binance API) goes here.
 * For now: marks as syncing, bumps lastSync.
 */
export async function syncAccount(accountId: string) {
  const user = await requireUser();
  const acc = await prisma.tradingAccount.findFirst({ where: { id: accountId, userId: user.id } });
  if (!acc) throw new Error("Not found");
  await prisma.tradingAccount.update({
    where: { id: accountId },
    data: { status: "SYNCED", lastSyncAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "ACCOUNT_SYNCED", target: accountId },
  });
  revalidatePath("/accounts");
}
