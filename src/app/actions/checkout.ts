"use server";

import { redirect } from "next/navigation";
import { createInvoice } from "@/lib/payments/invoice";
import type { CryptoNetwork, PlanTier } from "@prisma/client";

/** Create an invoice and redirect to the checkout page to show the pay-to address. */
export async function startUsdtCheckout(formData: FormData) {
  const planTier = String(formData.get("planTier") ?? "PRO") as PlanTier;
  const cycle = (String(formData.get("cycle") ?? "monthly")) as "monthly" | "yearly";
  const network = (String(formData.get("network") ?? "TRC20")) as CryptoNetwork;
  const invoice = await createInvoice({ planTier, cycle, network });
  redirect(`/checkout/${invoice.id}`);
}
