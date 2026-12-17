import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Simple liveness probe. Returns 200 if DB connection is healthy. */
export async function GET() {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      db: "up",
      latencyMs: Date.now() - start,
      time: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ ok: false, db: "down", error: String(err) }, { status: 503 });
  }
}
