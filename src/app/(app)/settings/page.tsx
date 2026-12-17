"use client";

import { useState } from "react";
import { User, Shield, Eye, Bell, CreditCard, Check, Zap } from "lucide-react";
import { Card, Button, Input, Label, Switch, Badge, Avatar } from "@/components/ui";
import { Verified } from "@/components/shared";
import { motion, AnimatePresence } from "@/components/motion";
import { currentUser } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "privacy", label: "Privacy", icon: Eye },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "billing", label: "Billing", icon: CreditCard },
];

function Row({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-0">
      <div>
        <div className="text-[13.5px] font-medium text-text">{title}</div>
        {desc && <div className="text-[12.5px] text-muted">{desc}</div>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState("profile");
  const [toggles, setToggles] = useState({ public: true, verified: true, email: true, push: false, ai: true, comps: true });
  const set = (k: keyof typeof toggles) => (v: boolean) => setToggles((t) => ({ ...t, [k]: v }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
      {/* Tab nav */}
      <nav className="flex gap-1.5 overflow-x-auto lg:flex-col">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn("relative flex items-center gap-2.5 whitespace-nowrap rounded-[var(--radius-md)] px-3 py-2.5 text-[13.5px] font-medium transition", tab === t.id ? "text-text" : "text-muted hover:text-text")}>
            {tab === t.id && <motion.span layoutId="settingsTab" className="absolute inset-0 rounded-[var(--radius-md)] border border-border bg-panel-2" transition={{ type: "spring", stiffness: 320, damping: 26 }} />}
            <t.icon size={16} className="relative z-10" />
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </nav>

      {/* Panels */}
      <div className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            {tab === "profile" && (
              <Card className="p-6">
                <h2 className="text-[16px] font-semibold tracking-tight text-text">Profile</h2>
                <div className="mt-5 flex items-center gap-4">
                  <Avatar name={currentUser.name} size={64} />
                  <div><Button variant="secondary" size="sm">Change avatar</Button><div className="mt-1.5 text-[11.5px] text-faint">JPG or PNG, max 2MB</div></div>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div><Label>First name</Label><Input defaultValue="Ethan" /></div>
                  <div><Label>Last name</Label><Input defaultValue="Reynolds" /></div>
                  <div><Label>Handle</Label><Input defaultValue={currentUser.handle} /></div>
                  <div><Label>Title</Label><Input defaultValue={currentUser.title} /></div>
                </div>
                <div className="mt-4"><Label>Bio</Label><textarea rows={3} defaultValue={currentUser.bio} className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text focus:border-border-strong focus:outline-none" /></div>
                <div className="mt-5 flex justify-end gap-2"><Button variant="ghost">Cancel</Button><Button variant="primary">Save changes</Button></div>
              </Card>
            )}

            {tab === "security" && (
              <Card className="p-6">
                <h2 className="text-[16px] font-semibold tracking-tight text-text">Security</h2>
                <div className="mt-4">
                  <Row title="Password" desc="Last changed 3 months ago"><Button variant="secondary" size="sm">Change</Button></Row>
                  <Row title="Two-factor authentication" desc="Add an extra layer of security"><Badge tone="positive"><Check size={11} /> Enabled</Badge></Row>
                  <Row title="Active sessions" desc="2 devices currently signed in"><Button variant="secondary" size="sm">Manage</Button></Row>
                  <Row title="API keys" desc="For programmatic access"><Button variant="secondary" size="sm">View</Button></Row>
                </div>
              </Card>
            )}

            {tab === "privacy" && (
              <Card className="p-6">
                <h2 className="text-[16px] font-semibold tracking-tight text-text">Privacy</h2>
                <div className="mt-4">
                  <Row title="Public profile" desc="Let anyone view your trading profile"><Switch checked={toggles.public} onChange={set("public")} /></Row>
                  <Row title="Show verified P&L" desc="Display broker-verified returns publicly"><Switch checked={toggles.verified} onChange={set("verified")} /></Row>
                  <Row title="Appear on leaderboards" desc="Compete in global & community rankings"><Switch checked={toggles.comps} onChange={set("comps")} /></Row>
                </div>
              </Card>
            )}

            {tab === "notifications" && (
              <Card className="p-6">
                <h2 className="text-[16px] font-semibold tracking-tight text-text">Notifications</h2>
                <div className="mt-4">
                  <Row title="Email notifications" desc="Weekly reports and account activity"><Switch checked={toggles.email} onChange={set("email")} /></Row>
                  <Row title="Push notifications" desc="Real-time alerts on your devices"><Switch checked={toggles.push} onChange={set("push")} /></Row>
                  <Row title="AI insights" desc="Get notified when new patterns are detected"><Switch checked={toggles.ai} onChange={set("ai")} /></Row>
                </div>
              </Card>
            )}

            {tab === "billing" && (
              <Card className="p-6">
                <h2 className="text-[16px] font-semibold tracking-tight text-text">Billing</h2>
                <div className="mt-5 flex items-center justify-between rounded-[var(--radius-lg)] border border-border bg-panel-2 p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-panel-3"><Zap size={18} className="text-text" /></div>
                    <div>
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-text">Pro plan <Badge tone="neutral">Trial</Badge></div>
                      <div className="text-[12px] text-muted">12 days left · $29/mo after trial</div>
                    </div>
                  </div>
                  <Button variant="primary" size="sm">Upgrade now</Button>
                </div>
                <div className="mt-4">
                  <Row title="Payment method" desc="No card on file"><Button variant="secondary" size="sm">Add card</Button></Row>
                  <Row title="Billing history" desc="Download past invoices"><Button variant="secondary" size="sm">View</Button></Row>
                </div>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
