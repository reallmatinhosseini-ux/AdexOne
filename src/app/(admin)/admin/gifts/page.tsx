import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader, Badge } from "@/components/ui";
import { Gift, Clock, CheckCircle2, XCircle } from "lucide-react";
import { GiftGrantForm } from "./grant-form";
import { GiftRow } from "./gift-row";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gifts & Trials · Admin" };

export default async function AdminGiftsPage() {
  await requireAdmin();

  const [gifts, summary] = await Promise.all([
    prisma.giftedAccess.findMany({
      include: {
        user: { select: { id: true, name: true, handle: true, email: true, avatarUrl: true } },
        grantedBy: { select: { name: true, handle: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    getSummary(),
  ]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="display text-[22px] font-bold text-text">Gifts & Trials</h1>
        <p className="mt-1 text-[13px] text-muted">
          Grant, extend, modify or revoke trial access. Gifts are tracked separately from paid billing.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard label="Active gifts" value={summary.active} icon={<Gift size={14} />} tone="positive" />
        <SummaryCard label="Expiring in 7 days" value={summary.expiring} icon={<Clock size={14} />} tone="warning" />
        <SummaryCard label="Expired" value={summary.expired} icon={<CheckCircle2 size={14} />} tone="neutral" />
        <SummaryCard label="Revoked" value={summary.revoked} icon={<XCircle size={14} />} tone="negative" />
      </div>

      <Card className="p-5">
        <CardHeader title="Grant new gift" subtitle="Assign trial access to any user by ID, handle or email" className="px-0 pt-0" />
        <GiftGrantForm />
      </Card>

      <Card className="p-5">
        <CardHeader title="Gift history" subtitle={`${gifts.length} record${gifts.length === 1 ? "" : "s"}`} className="px-0 pt-0" />
        {gifts.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">No gifts granted yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {gifts.map((g) => <GiftRow key={g.id} gift={g} />)}
          </div>
        )}
      </Card>
    </div>
  );
}

async function getSummary() {
  const now = new Date();
  const soon = new Date(now.getTime() + 7 * 86_400_000);
  const [active, expiring, expired, revoked] = await Promise.all([
    prisma.giftedAccess.count({ where: { status: "ACTIVE", expiresAt: { gt: now } } }),
    prisma.giftedAccess.count({ where: { status: "ACTIVE", expiresAt: { gt: now, lt: soon } } }),
    prisma.giftedAccess.count({ where: { OR: [{ status: "EXPIRED" }, { status: "ACTIVE", expiresAt: { lte: now } }] } }),
    prisma.giftedAccess.count({ where: { status: "REVOKED" } }),
  ]);
  return { active, expiring, expired, revoked };
}

function SummaryCard({ label, value, icon, tone }: { label: string; value: number; icon: React.ReactNode; tone: "positive" | "warning" | "neutral" | "negative" }) {
  return (
    <Card className="p-[18px]">
      <div className="flex items-center justify-between text-[12px] text-muted">
        {label}
        <Badge tone={tone}>{icon}</Badge>
      </div>
      <div className="display mt-2 text-[24px] font-bold tabular text-text">{value}</div>
    </Card>
  );
}
