import Link from "next/link";
import { User, Shield, Eye, CreditCard, Globe, Lock, Check } from "lucide-react";
import { Card, Button, Input, Label, Avatar } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateProfile, changePassword } from "@/app/actions/user";
import { PrivacyForm } from "./privacy-form";

export const dynamic = "force-dynamic";

const TABS = [
  { label: "Profile", icon: User },
  { label: "Privacy", icon: Eye },
  { label: "Security", icon: Shield },
  { label: "Billing", icon: CreditCard, href: "/settings/billing" },
];

function Row({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-0">
      <div>
        <div className="text-[13.5px] font-medium text-text">{title}</div>
        {desc && <div className="mt-0.5 text-[12.5px] text-muted">{desc}</div>}
      </div>
      {children}
    </div>
  );
}

export default async function SettingsPage() {
  const user = await requireUser();
  const sub = await prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
      {/* Quick nav */}
      <nav className="space-y-0.5">
        {TABS.map((t) => (
          t.href ? (
            <Link key={t.label} href={t.href} className="flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-[13.5px] font-medium text-muted hover:bg-panel-3 hover:text-text">
              <t.icon size={15} /> {t.label}
            </Link>
          ) : (
            <a key={t.label} href={`#${t.label.toLowerCase()}`} className="flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-[13.5px] font-medium text-muted hover:bg-panel-3 hover:text-text">
              <t.icon size={15} /> {t.label}
            </a>
          )
        ))}
      </nav>

      <div className="space-y-6">
        {/* Profile */}
        <Card id="profile" className="p-6">
          <h2 className="text-[16px] font-semibold tracking-tight text-text">Profile</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Your public identity. Only fields you choose are shared publicly.</p>
          <form action={updateProfile} className="mt-5 space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size={64} />
              <div className="text-[11.5px] text-faint">Avatar upload coming soon</div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><Label>Display name</Label><Input name="name" defaultValue={user.name} required /></div>
              <div><Label>Handle</Label><Input name="handle" defaultValue={user.handle} required /></div>
              <div><Label>Country</Label><Input name="country" defaultValue={user.country ?? ""} placeholder="e.g. United Kingdom" /></div>
              <div><Label>Title</Label><Input name="title" defaultValue={user.title ?? ""} placeholder="e.g. Funded Forex Trader" /></div>
            </div>
            <div><Label>Bio</Label>
              <textarea name="bio" rows={3} defaultValue={user.bio ?? ""} placeholder="A short bio shown on your profile."
                className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text focus:border-border-strong focus:outline-none" />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-border pt-4">
              <Button type="submit" variant="primary">Save profile</Button>
            </div>
          </form>
        </Card>

        {/* Privacy */}
        <Card id="privacy" className="p-6">
          <h2 className="text-[16px] font-semibold tracking-tight text-text">Privacy</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">You choose exactly what's on your public profile.</p>
          <PrivacyForm viewer={{
            visibility: user.visibility,
            shareWinRate: user.shareWinRate,
            shareReturn: user.shareReturn,
            sharePnl: user.sharePnl,
            shareHistory: user.shareHistory,
            shareAchievements: user.shareAchievements,
            shareCommunity: user.shareCommunity,
          }} />
        </Card>

        {/* Security */}
        <Card id="security" className="p-6">
          <h2 className="text-[16px] font-semibold tracking-tight text-text">Security</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Change your password. Email and 2FA coming soon.</p>
          <form action={changePassword} className="mt-5 space-y-4">
            <div><Label>Current password</Label><Input type="password" name="currentPassword" required /></div>
            <div><Label>New password</Label><Input type="password" name="newPassword" required minLength={8} placeholder="At least 8 characters" /></div>
            <div className="flex justify-end gap-2.5 border-t border-border pt-4">
              <Button type="submit" variant="primary">Change password</Button>
            </div>
          </form>
        </Card>

        {/* Billing shortcut */}
        <Card className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-[14px] font-semibold text-text">Current plan: {sub?.plan.name ?? "Starter"} {sub?.status === "ACTIVE" && <span className="ml-1 rounded-full bg-[var(--positive-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--positive)]">Active</span>}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">
              {sub?.currentPeriodEnd ? `Renews ${new Date(sub.currentPeriodEnd).toLocaleDateString()}` : "Upgrade for auto-sync, AI reviews and communities."}
            </div>
          </div>
          <Link href="/settings/billing"><Button variant="secondary" className="gap-1.5"><CreditCard size={14} /> Manage billing</Button></Link>
        </Card>
      </div>
    </div>
  );
}
