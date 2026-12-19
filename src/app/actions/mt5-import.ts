"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseMT5Report, type ParsedTrade } from "@/lib/mt5-import";
import type { TradeDirection, TradeStatus } from "@prisma/client";

/**
 * Accept an MT5 HTML statement or CSV export, parse closed positions, and
 * append them to the user's Trade history. Creates a TradingAccount (MT5,
 * MANUAL kind) on the fly if the user hasn't connected one.
 *
 * Dedupe strategy: since we don't carry a dedicated externalId column yet,
 * we store the MT5 ticket/position id inside the tags[] array and skip
 * rows whose tag is already present for this user.
 */
export async function importMt5Report(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("file");
  const accountIdRaw = String(formData.get("accountId") ?? "");

  if (!(file instanceof File)) {
    return { ok: false as const, error: "No file provided." };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { ok: false as const, error: "File too large (max 10 MB)." };
  }

  const content = await file.text();
  const report = parseMT5Report(file.name, content);

  if (report.trades.length === 0) {
    return {
      ok: false as const,
      error: report.warnings[0] ?? "Could not find any trades in this file.",
    };
  }

  // Resolve (or create) the destination account.
  let accountId: string | null = accountIdRaw || null;
  if (accountId) {
    const owned = await prisma.tradingAccount.findFirst({
      where: { id: accountId, userId: user.id },
      select: { id: true },
    });
    if (!owned) accountId = null;
  }
  if (!accountId) {
    const created = await prisma.tradingAccount.create({
      data: {
        userId: user.id,
        broker: "MT5 import",
        platform: "MT5",
        login: `import-${Date.now()}`,
        kind: "LIVE",
        status: "SYNCED",
        verified: false,
        lastSyncAt: new Date(),
      },
    });
    accountId = created.id;
  }

  // Load existing external IDs we've already imported for this user so we can dedupe.
  const existing = await prisma.trade.findMany({
    where: { userId: user.id, tags: { has: "mt5-import" } },
    select: { tags: true },
    take: 10_000,
  });
  const seen = new Set<string>();
  for (const t of existing) {
    for (const tag of t.tags) if (tag.startsWith("mt5:")) seen.add(tag);
  }

  const toCreate = report.trades
    .map(mapToPrismaInput)
    .filter((t) => !seen.has(`mt5:${t.externalId}`));

  if (toCreate.length === 0) {
    return {
      ok: true as const,
      inserted: 0,
      skipped: report.trades.length,
      scanned: report.rowsScanned,
      accountId,
    };
  }

  // createMany is a single INSERT (works over HTTP); avoids $transaction's WebSocket need.
  const created = await prisma.trade.createMany({
    data: toCreate.map((t) => ({
      userId: user.id,
      accountId: accountId!,
      symbol: t.symbol,
      assetClass: "FOREX" as const,
      direction: t.direction,
      status: t.status,
      openedAt: t.openedAt,
      closedAt: t.closedAt,
      entry: t.entry,
      exit: t.exit,
      size: t.size,
      pnl: t.pnl,
      rMultiple: 0,
      fees: t.fees,
      strategy: "MT5 import",
      tags: ["mt5-import", `mt5:${t.externalId}`],
    })),
    skipDuplicates: true,
  });
  const inserted = { length: created.count };

  await prisma.tradingAccount.update({
    where: { id: accountId },
    data: { lastSyncAt: new Date(), status: "SYNCED" },
  });

  revalidatePath("/accounts");
  revalidatePath("/dashboard");
  revalidatePath("/journal");
  revalidatePath("/analytics");

  return {
    ok: true as const,
    inserted: inserted.length,
    skipped: report.trades.length - toCreate.length,
    scanned: report.rowsScanned,
    accountId,
  };
}

function mapToPrismaInput(p: ParsedTrade) {
  const status: TradeStatus = p.pnl > 0 ? "WIN" : p.pnl < 0 ? "LOSS" : "BREAKEVEN";
  return {
    externalId: p.externalId,
    symbol: p.symbol,
    direction: p.direction as TradeDirection,
    status,
    openedAt: p.openedAt,
    closedAt: p.closedAt,
    entry: p.entry,
    exit: p.exit,
    size: p.size,
    pnl: p.pnl,
    fees: p.fees,
  };
}
