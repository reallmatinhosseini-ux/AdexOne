import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import type { TradeDirection, TradeStatus } from "@prisma/client";

/**
 * MT5 Expert Advisor → backend sync endpoint.
 *
 * The EA posts a JSON batch of closed deals to this route using a per-user
 * sync token (header `X-Adex-Token`). Token is minted when the user clicks
 * Connect on /accounts/mt5 and is tied to exactly one TradingAccount.
 *
 * We:
 *   1. Authenticate the token (no user session needed — this is the EA).
 *   2. Dedupe by (accountId, externalId) — MT5 position/deal id.
 *   3. Insert new rows as source=MT5_SYNC → contributes to verified stats.
 *   4. Mark the account as verified + update lastSyncAt + balance/equity.
 *   5. Never trust manual edits — a MT5_SYNC trade is immutable server-side
 *      except via a later sync overwriting the same externalId.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DealSchema = z.object({
  externalId: z.string().min(1).max(64),
  symbol: z.string().min(1).max(32),
  direction: z.enum(["LONG", "SHORT"]),
  openedAt: z.string(),  // ISO
  closedAt: z.string(),
  entry: z.number(),
  exit: z.number(),
  size: z.number(),
  pnl: z.number(),
  commission: z.number().optional().default(0),
  swap: z.number().optional().default(0),
  fee: z.number().optional().default(0),
});

const PayloadSchema = z.object({
  broker: z.string().optional(),
  server: z.string().optional(),
  login: z.string().optional(),
  balance: z.number().optional(),
  equity: z.number().optional(),
  currency: z.string().optional(),
  leverage: z.string().optional(),
  deals: z.array(DealSchema).max(2000),
});

export async function POST(req: Request) {
  const token = req.headers.get("x-adex-token") ?? "";
  if (!token || token.length < 16) {
    return NextResponse.json({ ok: false, error: "missing or invalid token" }, { status: 401 });
  }

  const account = await prisma.tradingAccount.findUnique({ where: { syncToken: token } });
  if (!account) {
    return NextResponse.json({ ok: false, error: "unknown token" }, { status: 401 });
  }
  if (account.platform !== "MT5") {
    return NextResponse.json({ ok: false, error: "token not an MT5 account" }, { status: 400 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 }); }

  const parsed = PayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }
  const data = parsed.data;

  // Update account metadata
  await prisma.tradingAccount.update({
    where: { id: account.id },
    data: {
      broker: data.broker || account.broker,
      server: data.server ?? account.server,
      login: data.login || account.login,
      balance: data.balance ?? account.balance,
      equity: data.equity ?? account.equity,
      currency: data.currency ?? account.currency,
      leverage: data.leverage ?? account.leverage,
      status: "SYNCED",
      verified: true,
      lastSyncAt: new Date(),
    },
  });

  // Insert deals, deduping by (accountId, externalId).
  // NOTE: we deliberately use findFirst + create/update (single queries over
  // HTTP) instead of upsert/$transaction, which require a WebSocket the
  // Vercel serverless runtime won't reliably open against Neon.
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  for (const d of data.deals) {
    const status: TradeStatus = d.pnl > 0 ? "WIN" : d.pnl < 0 ? "LOSS" : "BREAKEVEN";
    const fees = (d.commission ?? 0) + (d.swap ?? 0) + (d.fee ?? 0);
    try {
      const existing = await prisma.trade.findFirst({
        where: { accountId: account.id, externalId: d.externalId },
        select: { id: true },
      });
      if (existing) {
        await prisma.trade.update({
          where: { id: existing.id },
          data: {
            symbol: d.symbol, direction: d.direction as TradeDirection, status,
            openedAt: new Date(d.openedAt), closedAt: new Date(d.closedAt),
            entry: d.entry, exit: d.exit, size: d.size, pnl: d.pnl, fees,
          },
        });
        updated += 1;
      } else {
        await prisma.trade.create({
          data: {
            userId: account.userId, accountId: account.id, externalId: d.externalId,
            source: "MT5_SYNC", symbol: d.symbol, assetClass: "FOREX",
            direction: d.direction as TradeDirection, status,
            openedAt: new Date(d.openedAt), closedAt: new Date(d.closedAt),
            entry: d.entry, exit: d.exit, size: d.size, pnl: d.pnl, rMultiple: 0, fees,
            strategy: "MT5 sync", tags: ["mt5-sync", `mt5:${d.externalId}`],
          },
        });
        inserted += 1;
      }
    } catch {
      skipped += 1;
    }
  }

  await prisma.auditLog.create({
    data: {
      actorId: account.userId,
      action: "MT5_SYNC",
      target: account.id,
      meta: { inserted, skipped, total: data.deals.length },
    },
  }).catch(() => {});

  return NextResponse.json({
    ok: true,
    accountId: account.id,
    inserted,
    updated,
    skipped,
    total: data.deals.length,
    nextPoll: 60,
  });
}

export function GET() {
  return NextResponse.json({ ok: true, name: "adex-mt5-sync", version: 1 });
}
