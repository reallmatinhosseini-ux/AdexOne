import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Returns the signed-in user with their plan — useful for client components. */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 401 });
  const sub = await prisma.subscription.findUnique({
    where: { userId: session.userId },
    include: { plan: { select: { tier: true, name: true } } },
  });
  return NextResponse.json({
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      handle: session.user.handle,
      role: session.user.role,
      visibility: session.user.visibility,
      onboardingComplete: session.user.onboardingComplete,
      plan: sub?.plan ?? { tier: "STARTER", name: "Starter" },
      subscription: sub ? { status: sub.status, renewsAt: sub.currentPeriodEnd } : null,
    },
  });
}
