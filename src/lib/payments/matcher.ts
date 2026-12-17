import "server-only";
import { Prisma, type CryptoNetwork, type Invoice } from "@prisma/client";
import { prisma } from "../db";

/* ============================================================
   USDT on-chain transaction matcher.

   Handles all 6 exception scenarios atomically:
     1. UNDERPAID       — tx < expected → status=PARTIAL, invoice stays open
     2. OVERPAID        — tx > expected → status=OVERPAID, flagged for review
     3. UNMATCHED       — no invoice for this amount/wallet
     4. DUPLICATE       — same txHash seen before
     5. WRONG_NETWORK   — tx received on a network we don't support
     6. UNCONFIRMED     — tx seen but not enough confirmations yet

   Invariants:
     - Every detected tx is persisted (nothing is ever dropped).
     - A subscription is NEVER activated from a PARTIAL / UNCONFIRMING invoice.
     - Processing a tx is idempotent (same hash → same result, no double-credit).
     - Multiple txs can sum to pay a single invoice.
   ============================================================ */

export interface IncomingTx {
  txHash: string;
  network: CryptoNetwork | string; // string allowed for wrong-network detection
  toAddress: string;
  fromAddress?: string;
  amount: string | number | Prisma.Decimal; // USDT amount (not wei)
  tokenSymbol?: string;
  blockNumber?: number | bigint;
  confirmations?: number;
  raw?: unknown;
}

export type MatchOutcome =
  | { kind: "DUPLICATE"; txId: string }
  | { kind: "WRONG_NETWORK"; txId: string }
  | { kind: "UNMATCHED"; txId: string; exceptionId: string }
  | { kind: "UNCONFIRMED"; txId: string; invoiceId: string }
  | { kind: "PARTIAL"; txId: string; invoiceId: string; remaining: string }
  | { kind: "OVERPAID"; txId: string; invoiceId: string; excess: string; exceptionId: string }
  | { kind: "PAID"; txId: string; invoiceId: string };

const SUPPORTED: CryptoNetwork[] = ["TRC20", "ERC20", "BEP20"];

function isSupportedNetwork(n: string): n is CryptoNetwork {
  return (SUPPORTED as string[]).includes(n);
}

function dec(v: string | number | Prisma.Decimal) {
  return v instanceof Prisma.Decimal ? v : new Prisma.Decimal(v);
}

/**
 * Process a single incoming transaction. Fully idempotent.
 * Called from the blockchain monitor for every tx it sees.
 */
export async function processTransaction(tx: IncomingTx): Promise<MatchOutcome> {
  // 1. DUPLICATE CHECK — idempotent by (txHash, network)
  const existing = await prisma.paymentTransaction.findFirst({
    where: { txHash: tx.txHash },
  });
  if (existing) {
    return { kind: "DUPLICATE", txId: existing.id };
  }

  // 2. WRONG NETWORK — persist the tx, flag it, do not match
  if (!isSupportedNetwork(String(tx.network))) {
    const created = await prisma.$transaction(async (db) => {
      const persisted = await db.paymentTransaction.create({
        data: {
          txHash: tx.txHash,
          network: "TRC20", // placeholder — real value in raw payload
          toAddress: tx.toAddress,
          fromAddress: tx.fromAddress,
          amount: dec(tx.amount),
          tokenSymbol: tx.tokenSymbol ?? "USDT",
          blockNumber: tx.blockNumber ? BigInt(tx.blockNumber) : null,
          confirmations: tx.confirmations ?? 0,
          matchStatus: "WRONG_NETWORK",
          raw: tx.raw as Prisma.InputJsonValue,
        },
      });
      await db.paymentException.create({
        data: {
          kind: "WRONG_NETWORK",
          txId: persisted.id,
          severity: "high",
          message: `Received ${tx.amount} USDT on unsupported network "${tx.network}". Manual recovery required.`,
          context: { txHash: tx.txHash, network: String(tx.network), toAddress: tx.toAddress },
        },
      });
      await db.auditLog.create({
        data: { action: "TX_WRONG_NETWORK", target: persisted.id, meta: { txHash: tx.txHash, network: String(tx.network) } },
      });
      return persisted;
    });
    return { kind: "WRONG_NETWORK", txId: created.id };
  }

  const network = String(tx.network) as CryptoNetwork;
  const amount = dec(tx.amount);
  const confirmations = tx.confirmations ?? 0;

  // 3. Try to find a matching invoice (open + correct wallet + correct network + close amount)
  //    We match by (network, walletAddress) and then prefer amount-exact matches.
  const openInvoices = await prisma.invoice.findMany({
    where: {
      network,
      walletAddress: tx.toAddress,
      status: { in: ["PENDING", "PARTIAL", "CONFIRMING"] },
    },
    orderBy: { createdAt: "asc" },
  });

  // Preferred: an invoice whose remaining expected amount equals this tx amount (unique-amount match)
  // Fallback: an invoice whose expected amount matches (fresh unpaid invoice)
  let target: Invoice | null = null;
  for (const inv of openInvoices) {
    const remaining = inv.expectedAmount.sub(inv.receivedAmount);
    if (remaining.equals(amount) || inv.expectedAmount.equals(amount)) {
      target = inv;
      break;
    }
  }
  // Loose fallback: any open invoice that looks right by base amount (for underpayments)
  if (!target) {
    for (const inv of openInvoices) {
      if (amount.lte(inv.expectedAmount.sub(inv.receivedAmount))) {
        target = inv;
        break;
      }
    }
  }

  // 4. UNMATCHED — tx received but no invoice fits. Persist + flag.
  if (!target) {
    const created = await prisma.$transaction(async (db) => {
      const persisted = await db.paymentTransaction.create({
        data: {
          txHash: tx.txHash,
          network,
          toAddress: tx.toAddress,
          fromAddress: tx.fromAddress,
          amount,
          tokenSymbol: tx.tokenSymbol ?? "USDT",
          blockNumber: tx.blockNumber ? BigInt(tx.blockNumber) : null,
          confirmations,
          matchStatus: "UNMATCHED",
          raw: tx.raw as Prisma.InputJsonValue,
        },
      });
      const exception = await db.paymentException.create({
        data: {
          kind: "UNMATCHED",
          txId: persisted.id,
          severity: "medium",
          message: `Received ${amount.toString()} ${tx.tokenSymbol ?? "USDT"} on ${network} to ${tx.toAddress}, but no matching invoice.`,
          context: { txHash: tx.txHash, amount: amount.toString(), toAddress: tx.toAddress },
        },
      });
      await db.auditLog.create({
        data: { action: "TX_UNMATCHED", target: persisted.id, meta: { txHash: tx.txHash, amount: amount.toString() } },
      });
      return { persisted, exception };
    });
    return { kind: "UNMATCHED", txId: created.persisted.id, exceptionId: created.exception.id };
  }

  // 5. UNCONFIRMED — we have a matching invoice but not enough confirmations.
  //    Store the tx as MATCHED but keep invoice in CONFIRMING. Activation waits.
  if (confirmations < target.requiredConfs) {
    const created = await prisma.$transaction(async (db) => {
      const persisted = await db.paymentTransaction.create({
        data: {
          txHash: tx.txHash,
          network,
          walletId: target!.walletId,
          toAddress: tx.toAddress,
          fromAddress: tx.fromAddress,
          amount,
          tokenSymbol: tx.tokenSymbol ?? "USDT",
          blockNumber: tx.blockNumber ? BigInt(tx.blockNumber) : null,
          confirmations,
          matchStatus: "MATCHED",
          invoiceId: target!.id,
          raw: tx.raw as Prisma.InputJsonValue,
        },
      });
      await db.invoice.update({
        where: { id: target!.id },
        data: { status: "CONFIRMING", confirmations },
      });
      await db.auditLog.create({
        data: { action: "TX_UNCONFIRMED", target: persisted.id, meta: { invoiceId: target!.id, confirmations } },
      });
      return persisted;
    });
    return { kind: "UNCONFIRMED", txId: created.id, invoiceId: target.id };
  }

  // 6. Confirmed tx → update invoice.receivedAmount, decide PARTIAL / PAID / OVERPAID
  const result = await prisma.$transaction(async (db) => {
    // Re-read invoice inside the tx to avoid races with concurrent tx processors
    const fresh = await db.invoice.findUniqueOrThrow({ where: { id: target!.id } });
    const newReceived = fresh.receivedAmount.add(amount);
    const expected = fresh.expectedAmount;

    const persisted = await db.paymentTransaction.create({
      data: {
        txHash: tx.txHash,
        network,
        walletId: fresh.walletId,
        toAddress: tx.toAddress,
        fromAddress: tx.fromAddress,
        amount,
        tokenSymbol: tx.tokenSymbol ?? "USDT",
        blockNumber: tx.blockNumber ? BigInt(tx.blockNumber) : null,
        confirmations,
        confirmedAt: new Date(),
        matchStatus: newReceived.gt(expected) ? "EXCESS" : "MATCHED",
        invoiceId: fresh.id,
        raw: tx.raw as Prisma.InputJsonValue,
      },
    });

    // ---- PAID ----
    if (newReceived.equals(expected)) {
      await db.invoice.update({
        where: { id: fresh.id },
        data: {
          receivedAmount: newReceived,
          status: "PAID",
          confirmations,
          paidAt: new Date(),
        },
      });
      // Record a successful payment
      await db.payment.create({
        data: {
          userId: fresh.userId,
          invoiceId: fresh.id,
          amount,
          currency: "USDT",
          status: "succeeded",
          txHash: tx.txHash,
          network,
          description: `Invoice ${fresh.id}`,
        },
      });
      await db.auditLog.create({
        data: { action: "INVOICE_PAID", target: fresh.id, meta: { txHash: tx.txHash, amount: amount.toString() } },
      });
      return { kind: "PAID" as const, txId: persisted.id, invoiceId: fresh.id };
    }

    // ---- OVERPAID ----
    if (newReceived.gt(expected)) {
      const excess = newReceived.sub(expected);
      await db.invoice.update({
        where: { id: fresh.id },
        data: {
          receivedAmount: newReceived,
          status: "OVERPAID",
          confirmations,
          paidAt: new Date(),
        },
      });
      await db.payment.create({
        data: {
          userId: fresh.userId,
          invoiceId: fresh.id,
          amount,
          currency: "USDT",
          status: "succeeded",
          txHash: tx.txHash,
          network,
          description: `Invoice ${fresh.id} (overpayment of ${excess.toString()} USDT)`,
        },
      });
      const exception = await db.paymentException.create({
        data: {
          kind: "OVERPAID",
          invoiceId: fresh.id,
          txId: persisted.id,
          severity: "medium",
          message: `Invoice overpaid by ${excess.toString()} USDT. Review for refund / credit.`,
          context: { expected: expected.toString(), received: newReceived.toString(), excess: excess.toString() },
        },
      });
      await db.auditLog.create({
        data: { action: "INVOICE_OVERPAID", target: fresh.id, meta: { excess: excess.toString() } },
      });
      return { kind: "OVERPAID" as const, txId: persisted.id, invoiceId: fresh.id, excess: excess.toString(), exceptionId: exception.id };
    }

    // ---- UNDERPAID (PARTIAL) ----
    const remaining = expected.sub(newReceived);
    await db.invoice.update({
      where: { id: fresh.id },
      data: { receivedAmount: newReceived, status: "PARTIAL", confirmations },
    });
    // Register an informational exception (not blocking — user can top up)
    await db.paymentException.upsert({
      where: { id: `underpaid-${fresh.id}` }, // deterministic to avoid duplicates
      create: {
        id: `underpaid-${fresh.id}`,
        kind: "UNDERPAID",
        invoiceId: fresh.id,
        txId: persisted.id,
        severity: "low",
        message: `Invoice partially paid: received ${newReceived.toString()} of ${expected.toString()} USDT. Awaiting ${remaining.toString()} more.`,
        context: { expected: expected.toString(), received: newReceived.toString(), remaining: remaining.toString() },
      },
      update: {
        message: `Invoice partially paid: received ${newReceived.toString()} of ${expected.toString()} USDT. Awaiting ${remaining.toString()} more.`,
        context: { expected: expected.toString(), received: newReceived.toString(), remaining: remaining.toString() },
      },
    });
    await db.auditLog.create({
      data: { action: "INVOICE_PARTIAL", target: fresh.id, meta: { received: newReceived.toString(), remaining: remaining.toString() } },
    });
    return { kind: "PARTIAL" as const, txId: persisted.id, invoiceId: fresh.id, remaining: remaining.toString() };
  });

  // ---- Activate subscription AFTER the transaction commits, and only for PAID ----
  if (result.kind === "PAID") {
    await activateSubscriptionForInvoice(result.invoiceId).catch((err) => {
      // Never swallow — flag it as an exception the admin must resolve
      prisma.paymentException.create({
        data: {
          kind: "REFUND_REQUIRED",
          invoiceId: result.invoiceId,
          severity: "high",
          message: `Invoice marked PAID but subscription activation failed: ${String(err?.message ?? err)}. Manual intervention required.`,
          context: { error: String(err) },
        },
      }).catch(() => {});
    });
  }

  return result;
}

/** Idempotent subscription activation — safe to call multiple times. */
export async function activateSubscriptionForInvoice(invoiceId: string) {
  const inv = await prisma.invoice.findUniqueOrThrow({
    where: { id: invoiceId },
    include: { plan: true },
  });

  // Hard gate — only activate if invoice is in a fully-paid state.
  if (inv.status !== "PAID" && inv.status !== "OVERPAID") {
    throw new Error(`Cannot activate: invoice status is ${inv.status}`);
  }
  if (inv.activatedAt) return; // already activated, idempotent

  const planId = inv.planId;
  if (!planId) throw new Error("Invoice has no plan");

  const cycle = inv.cycle;
  const now = new Date();
  const periodEnd = new Date(now);
  if (cycle === "yearly") periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  else periodEnd.setMonth(periodEnd.getMonth() + 1);

  await prisma.$transaction(async (db) => {
    const sub = await db.subscription.upsert({
      where: { userId: inv.userId },
      create: {
        userId: inv.userId,
        planId,
        status: "ACTIVE",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
      update: {
        planId,
        status: "ACTIVE",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
      },
    });
    await db.invoice.update({
      where: { id: invoiceId },
      data: { activatedAt: now, subscriptionId: sub.id },
    });
    await db.auditLog.create({
      data: {
        actorId: inv.userId,
        action: "SUBSCRIPTION_ACTIVATED",
        target: sub.id,
        meta: { invoiceId, planId, cycle },
      },
    });
  });
}
