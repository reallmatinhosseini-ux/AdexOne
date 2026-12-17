import "server-only";
import { prisma } from "../db";
import { requireUser } from "../auth";
import type { CryptoNetwork, PlanTier } from "@prisma/client";
import { Prisma } from "@prisma/client";

/* ============================================================
   Invoice creation with UNIQUE AMOUNT MATCHING.

   On-chain USDT doesn't support memos the way bank wires do.
   So we tag each invoice with a sub-cent unique amount (e.g. 29.004731)
   that no other PENDING/PARTIAL invoice on the same network has.
   When a tx comes in for exactly that amount, we know which invoice it belongs to.

   A 6-digit nano-cent space (±0.000001 → 0.000999) gives us ~1000 concurrent
   active invoices per base price per network, which is plenty.
   ============================================================ */

const INVOICE_TTL_MIN = 30;       // invoice expires after 30 min of no payment
const REQUIRED_CONFIRMATIONS = 1; // USDT TRC-20 ~3s per block; 1 conf is safe

function toDecimal(n: number | string | Prisma.Decimal) {
  return new Prisma.Decimal(n);
}

/** Pick a unique amount by appending 1–999 nano-cents that isn't taken. */
async function uniqueAmount(base: Prisma.Decimal, network: CryptoNetwork) {
  for (let i = 0; i < 50; i++) {
    const nano = Math.floor(Math.random() * 999) + 1; // 1..999
    const candidate = base.plus(new Prisma.Decimal(nano).div(1_000_000));
    const clash = await prisma.invoice.findFirst({
      where: {
        expectedAmount: candidate,
        network,
        status: { in: ["PENDING", "PARTIAL", "CONFIRMING"] },
      },
      select: { id: true },
    });
    if (!clash) return candidate;
  }
  throw new Error("Could not allocate a unique invoice amount — contact support");
}

export interface CreateInvoiceInput {
  planTier: PlanTier;
  cycle?: "monthly" | "yearly";
  network: CryptoNetwork;
}

export async function createInvoice(input: CreateInvoiceInput) {
  const user = await requireUser();
  const cycle = input.cycle ?? "monthly";

  const plan = await prisma.plan.findUnique({ where: { tier: input.planTier } });
  if (!plan) throw new Error("Plan not found");

  // USDT is 1:1 USD. Plan.priceMonthly is in cents.
  const basePriceCents = cycle === "yearly" ? plan.priceYearly : plan.priceMonthly;
  const base = toDecimal(basePriceCents).div(100);

  const wallet = await prisma.receivingWallet.findUnique({
    where: { network: input.network },
  });
  if (!wallet || !wallet.active) {
    throw new Error(`No active receiving wallet for ${input.network}. Ask admin to configure one.`);
  }

  const expectedAmount = await uniqueAmount(base, input.network);

  const invoice = await prisma.invoice.create({
    data: {
      userId: user.id,
      planId: plan.id,
      cycle,
      baseAmount: base,
      expectedAmount,
      network: input.network,
      walletId: wallet.id,
      walletAddress: wallet.address,
      status: "PENDING",
      requiredConfs: REQUIRED_CONFIRMATIONS,
      expiresAt: new Date(Date.now() + INVOICE_TTL_MIN * 60 * 1000),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "INVOICE_CREATED",
      target: invoice.id,
      meta: { planTier: input.planTier, cycle, network: input.network, expectedAmount: expectedAmount.toString() },
    },
  });

  return invoice;
}

/** Called by a scheduled job to expire stale invoices. */
export async function expireStaleInvoices() {
  const stale = await prisma.invoice.findMany({
    where: {
      status: { in: ["PENDING", "PARTIAL"] },
      expiresAt: { lt: new Date() },
    },
  });
  for (const inv of stale) {
    const partial = inv.status === "PARTIAL";
    await prisma.invoice.update({ where: { id: inv.id }, data: { status: "EXPIRED" } });
    if (partial) {
      // Partially-paid invoice expired — require admin attention (refund likely)
      await prisma.paymentException.create({
        data: {
          kind: "REFUND_REQUIRED",
          invoiceId: inv.id,
          severity: "high",
          message: `Invoice expired with partial payment of ${inv.receivedAmount} USDT (expected ${inv.expectedAmount}). Refund decision required.`,
        },
      });
    }
    await prisma.auditLog.create({
      data: { action: "INVOICE_EXPIRED", target: inv.id, meta: { hadPartial: partial } },
    });
  }
  return stale.length;
}
