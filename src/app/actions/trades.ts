"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const TradeSchema = z.object({
  symbol: z.string().min(1).max(32),
  assetClass: z.enum(["FOREX", "CRYPTO", "INDICES", "STOCKS", "COMMODITIES", "OPTIONS", "FUTURES"]).default("FOREX"),
  direction: z.enum(["LONG", "SHORT"]),
  entry: z.coerce.number(),
  exit: z.coerce.number().optional(),
  stopLoss: z.coerce.number().optional(),
  takeProfit: z.coerce.number().optional(),
  size: z.coerce.number(),
  pnl: z.coerce.number().default(0),
  rMultiple: z.coerce.number().default(0),
  riskPct: z.coerce.number().optional(),
  fees: z.coerce.number().default(0),
  strategy: z.string().optional(),
  setup: z.string().optional(),
  session: z.enum(["LONDON", "NEW_YORK", "ASIA", "SYDNEY"]).optional(),
  tags: z.array(z.string()).default([]),
  emotion: z.string().optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  note: z.string().max(4000).optional(),
  chartUrl: z.string().max(3_000_000).optional(), // data URL or https link to the position screenshot
  openedAt: z.coerce.date(),
  closedAt: z.coerce.date().optional(),
  accountId: z.string().optional(),
});

export async function createTrade(input: unknown) {
  const user = await requireUser();
  const data = TradeSchema.parse(input);
  const status = data.exit === undefined
    ? "OPEN"
    : Math.abs(data.pnl) < 0.01 ? "BREAKEVEN" : data.pnl > 0 ? "WIN" : "LOSS";
  const trade = await prisma.trade.create({
    data: { ...data, status, userId: user.id },
  });
  revalidatePath("/journal");
  revalidatePath("/dashboard");
  return trade;
}

export async function updateTrade(id: string, input: unknown) {
  const user = await requireUser();
  const existing = await prisma.trade.findFirst({ where: { id, userId: user.id } });
  if (!existing) throw new Error("Not found");
  const data = TradeSchema.partial().parse(input);
  const updated = await prisma.trade.update({ where: { id }, data });
  revalidatePath("/journal");
  revalidatePath("/dashboard");
  return updated;
}

export async function deleteTrade(id: string) {
  const user = await requireUser();
  const existing = await prisma.trade.findFirst({ where: { id, userId: user.id } });
  if (!existing) throw new Error("Not found");
  await prisma.trade.delete({ where: { id } });
  revalidatePath("/journal");
  revalidatePath("/dashboard");
}

export async function listTrades(opts?: { limit?: number; cursor?: string }) {
  const user = await requireUser();
  return prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: { closedAt: "desc" },
    take: opts?.limit ?? 50,
    ...(opts?.cursor ? { skip: 1, cursor: { id: opts.cursor } } : {}),
  });
}
