import { Sidebar, MobileNav } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";
import { PageTransition } from "@/components/motion";
import { Tour } from "@/components/tour";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getActiveGift } from "@/lib/plan";

/**
 * Resolve the viewer's effective plan state for sidebar display:
 *  - "paid"  — active paid Subscription → show "Pro" / "Elite" as a Manage link
 *  - "gift"  — active admin gift        → show "Gift · N days left"
 *  - "none"  — nothing active           → show "Upgrade to Pro"
 */
async function resolvePlan(userId: string) {
  try {
    const [sub, gift] = await Promise.all([
      prisma.subscription.findUnique({ where: { userId }, include: { plan: true } }).catch(() => null),
      getActiveGift(userId),
    ]);
    if (gift) {
      const daysLeft = Math.max(0, Math.ceil((gift.expiresAt.getTime() - Date.now()) / 86_400_000));
      return { tier: gift.tier, source: "gift" as const, daysLeft };
    }
    if (sub && sub.status === "ACTIVE") {
      return { tier: sub.plan.tier, source: "paid" as const, daysLeft: null };
    }
    return { tier: "STARTER" as const, source: "none" as const, daysLeft: null };
  } catch {
    return { tier: "STARTER" as const, source: "none" as const, daysLeft: null };
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const u = session?.user;
  const plan = u ? await resolvePlan(u.id) : { tier: "STARTER" as const, source: "none" as const, daysLeft: null };
  const viewer = u
    ? { name: u.name, handle: u.handle, email: u.email, avatarUrl: u.avatarUrl ?? null, role: u.role, plan }
    : { name: "Guest", handle: "guest", email: "", avatarUrl: null, role: "USER" as const, plan };

  return (
    <div className="relative flex min-h-screen bg-bg">
      <Sidebar viewer={viewer} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="aura h-[360px] w-[520px] bg-white/[0.025]" style={{ top: -160, right: 40 }} />
        <Topbar viewer={viewer} />
        <main className="relative z-[1] flex-1 overflow-x-hidden px-4 pt-4 pb-24 sm:px-5 sm:pt-5 md:pb-10 lg:px-7">
          <div className="mx-auto w-full max-w-[1420px]">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
      <MobileNav />
      <Tour />
    </div>
  );
}
