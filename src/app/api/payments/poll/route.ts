import { NextResponse } from "next/server";
import { pollAllWallets } from "@/lib/payments/monitor";
import { expireStaleInvoices } from "@/lib/payments/invoice";

export const runtime = "nodejs";

/**
 * POST /api/payments/poll
 * Cron-friendly endpoint. Protect with CRON_SECRET env var.
 *
 * On Vercel: add this to vercel.json → crons → every 30s/1m.
 */
export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const expected = process.env.CRON_SECRET;
  if (expected && auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const [polled, expired] = await Promise.all([pollAllWallets(), expireStaleInvoices()]);
    return NextResponse.json({ ok: true, polled, expired });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

// Allow GET for convenience when cron providers use GET
export const GET = POST;
