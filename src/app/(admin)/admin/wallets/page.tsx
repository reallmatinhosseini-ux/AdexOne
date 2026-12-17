import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { upsertReceivingWallet } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminWalletsPage() {
  await requireAdmin();
  const wallets = await prisma.receivingWallet.findMany();
  const byNet = Object.fromEntries(wallets.map((w) => [w.network, w])) as Record<string, (typeof wallets)[number] | undefined>;

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <h1 className="display text-[28px] text-text">Receiving wallets</h1>
      <p className="mt-1 text-[13px] text-muted">Configure the USDT address customers pay into for each supported network.</p>

      <div className="mt-8 space-y-5">
        {(["TRC20", "ERC20", "BEP20"] as const).map((network) => {
          const w = byNet[network];
          return (
            <form
              key={network}
              action={async (formData) => {
                "use server";
                await upsertReceivingWallet({
                  network,
                  address: String(formData.get("address") ?? ""),
                  label: String(formData.get("label") ?? "") || undefined,
                  active: formData.get("active") === "on",
                });
              }}
              className="rounded-md border border-border bg-panel p-5"
            >
              <div className="flex items-center justify-between">
                <div className="mono-tag text-[12px] uppercase tracking-wider text-text">{network}</div>
                <div className="text-[11px] text-faint">USDT {network === "TRC20" ? "on TRON" : network === "ERC20" ? "on Ethereum" : "on BNB Chain"}</div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
                <label className="block">
                  <span className="mb-1 block text-[11.5px] text-muted">Wallet address</span>
                  <input name="address" defaultValue={w?.address ?? ""} placeholder="0x…  or  T…" required
                    className="mono-tag h-10 w-full rounded-md border border-border bg-panel-2 px-3 text-[12.5px] text-text focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11.5px] text-muted">Label (optional)</span>
                  <input name="label" defaultValue={w?.label ?? ""} placeholder="e.g. Treasury TRC-20"
                    className="h-10 w-full rounded-md border border-border bg-panel-2 px-3 text-[13px] text-text focus:outline-none" />
                </label>
                <label className="flex h-10 items-center gap-2 text-[12.5px] text-muted">
                  <input type="checkbox" name="active" defaultChecked={w?.active ?? true} /> Active
                </label>
                <button className="h-10 rounded-md bg-[var(--primary)] px-4 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
                  {w ? "Update" : "Add"}
                </button>
              </div>
            </form>
          );
        })}
      </div>
    </div>
  );
}
