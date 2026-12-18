"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { TradeDirection } from "@prisma/client";

/** Fallback for pre-migration: tell the user what to do instead of 500ing. */
async function wrap<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); }
  catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/does not exist|relation|no such table/i.test(msg)) {
      throw new Error("Backtesting table missing — run the manual migration SQL once against the DB.");
    }
    throw e;
  }
}

const SessionSchema = z.object({
  name: z.string().min(1).max(80),
  strategy: z.string().max(80).optional().or(z.literal("").transform(() => undefined)),
  market: z.string().max(40).optional().or(z.literal("").transform(() => undefined)),
  startingBalance: z.coerce.number().min(0).default(10000),
  challengeDays: z.coerce.number().int().optional(),
  notes: z.string().max(2000).optional().or(z.literal("").transform(() => undefined)),
});

export async function createBacktestSession(formData: FormData) {
  const user = await requireUser();
  const input = SessionSchema.parse(Object.fromEntries(formData));
  const s = await wrap(() =>
    prisma.backtestSession.create({
      data: {
        userId: user.id,
        name: input.name,
        strategy: input.strategy,
        market: input.market,
        startingBalance: input.startingBalance,
        challengeDays: input.challengeDays && input.challengeDays > 0 ? input.challengeDays : null,
        challengeStart: input.challengeDays && input.challengeDays > 0 ? new Date() : null,
        notes: input.notes,
      },
    })
  );
  revalidatePath("/backtesting");
  redirect(`/backtesting/${s.id}`);
}

export async function updateBacktestSession(id: string, patch: Partial<{ name: string; strategy: string | null; market: string | null; status: "ACTIVE" | "PAUSED" | "ARCHIVED"; notes: string | null; startingBalance: number }>) {
  const user = await requireUser();
  const existing = await wrap(() => prisma.backtestSession.findFirst({ where: { id, userId: user.id } }));
  if (!existing) throw new Error("Not found");
  await wrap(() => prisma.backtestSession.update({ where: { id }, data: patch }));
  revalidatePath(`/backtesting/${id}`);
  revalidatePath("/backtesting");
}

export async function deleteBacktestSession(id: string) {
  const user = await requireUser();
  const existing = await wrap(() => prisma.backtestSession.findFirst({ where: { id, userId: user.id } }));
  if (!existing) throw new Error("Not found");
  await wrap(() => prisma.backtestSession.delete({ where: { id } }));
  revalidatePath("/backtesting");
  redirect("/backtesting");
}

const TradeSchema = z.object({
  sessionId: z.string(),
  symbol: z.string().min(1).max(32),
  direction: z.enum(["LONG", "SHORT"]),
  entry: z.coerce.number(),
  exit: z.coerce.number(),
  size: z.coerce.number().default(1),
  rMultiple: z.coerce.number().default(0),
  pnl: z.coerce.number().default(0),
  setup: z.string().max(80).optional().or(z.literal("").transform(() => undefined)),
  note: z.string().max(2000).optional().or(z.literal("").transform(() => undefined)),
  takenAt: z.string().optional(),
});

export async function addBacktestTrade(formData: FormData) {
  const user = await requireUser();
  const input = TradeSchema.parse(Object.fromEntries(formData));
  const session = await wrap(() => prisma.backtestSession.findFirst({ where: { id: input.sessionId, userId: user.id } }));
  if (!session) throw new Error("Session not found");

  // Derive P&L and R from price/size if not provided manually.
  const dirSign = input.direction === "LONG" ? 1 : -1;
  const pnl = input.pnl !== 0 ? input.pnl : +(dirSign * (input.exit - input.entry) * input.size).toFixed(2);

  await wrap(() =>
    prisma.backtestTrade.create({
      data: {
        sessionId: input.sessionId,
        symbol: input.symbol,
        direction: input.direction as TradeDirection,
        entry: input.entry,
        exit: input.exit,
        size: input.size,
        rMultiple: input.rMultiple,
        pnl,
        setup: input.setup,
        note: input.note,
        takenAt: input.takenAt ? new Date(input.takenAt) : new Date(),
      },
    })
  );
  revalidatePath(`/backtesting/${input.sessionId}`);
  revalidatePath("/backtesting");
}

export async function deleteBacktestTrade(tradeId: string) {
  const user = await requireUser();
  const t = await wrap(() => prisma.backtestTrade.findUnique({ where: { id: tradeId }, include: { session: true } }));
  if (!t || t.session.userId !== user.id) throw new Error("Not found");
  await wrap(() => prisma.backtestTrade.delete({ where: { id: tradeId } }));
  revalidatePath(`/backtesting/${t.sessionId}`);
}
