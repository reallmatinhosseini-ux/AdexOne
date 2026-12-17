import "server-only";
import { prisma } from "../db";
import { processTransaction, type IncomingTx } from "./matcher";
import type { CryptoNetwork } from "@prisma/client";

/* ============================================================
   Blockchain monitor — polls each receiving wallet on each network
   and feeds every detected USDT transfer into the matcher.

   Called by:
     - A cron (recommended: every 30s) — see src/app/api/payments/poll/route.ts
     - A manual admin "sync now" button

   Providers used:
     - TRC-20: TronGrid  (env TRONGRID_API_KEY optional)
     - ERC-20: Etherscan (env ETHERSCAN_API_KEY required for real use)
     - BEP-20: BscScan   (env BSCSCAN_API_KEY required for real use)

   USDT contract addresses (mainnet):
     - TRC-20: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t
     - ERC-20: 0xdAC17F958D2ee523a2206206994597C13D831ec7
     - BEP-20: 0x55d398326f99059fF775485246999027B3197955
   ============================================================ */

const USDT_CONTRACTS: Record<CryptoNetwork, string> = {
  TRC20: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
  ERC20: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  BEP20: "0x55d398326f99059fF775485246999027B3197955",
};

/* -------- TRC-20 via TronGrid -------- */
async function fetchTronTransfers(address: string, since?: Date): Promise<IncomingTx[]> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.TRONGRID_API_KEY) headers["TRON-PRO-API-KEY"] = process.env.TRONGRID_API_KEY;
  const url = new URL(`https://api.trongrid.io/v1/accounts/${address}/transactions/trc20`);
  url.searchParams.set("only_to", "true");
  url.searchParams.set("contract_address", USDT_CONTRACTS.TRC20);
  url.searchParams.set("limit", "50");
  if (since) url.searchParams.set("min_timestamp", String(since.getTime()));

  const res = await fetch(url.toString(), { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`TronGrid ${res.status}`);
  const data = (await res.json()) as { data?: Array<{ transaction_id: string; from: string; to: string; value: string; token_info?: { decimals?: number; symbol?: string }; block_timestamp?: number }> };
  const rows = data.data ?? [];
  return rows.map((t) => {
    const decimals = t.token_info?.decimals ?? 6;
    const amount = (BigInt(t.value) / BigInt(10 ** Math.max(0, decimals - 6))).toString();
    const human = (Number(t.value) / 10 ** decimals).toFixed(6);
    return {
      txHash: t.transaction_id,
      network: "TRC20" as const,
      toAddress: t.to,
      fromAddress: t.from,
      amount: human,
      tokenSymbol: t.token_info?.symbol ?? "USDT",
      confirmations: 1, // TronGrid only returns confirmed txs by default
      raw: { source: "trongrid", tx: t, parsedAmount: amount },
    };
  });
}

/* -------- ERC-20 / BEP-20 via Etherscan-like API -------- */
async function fetchEvmTransfers(
  address: string,
  network: "ERC20" | "BEP20",
): Promise<IncomingTx[]> {
  const base =
    network === "ERC20" ? "https://api.etherscan.io/api" : "https://api.bscscan.com/api";
  const apiKey =
    network === "ERC20" ? process.env.ETHERSCAN_API_KEY : process.env.BSCSCAN_API_KEY;
  if (!apiKey) return []; // silent no-op until configured

  const url = new URL(base);
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "tokentx");
  url.searchParams.set("contractaddress", USDT_CONTRACTS[network]);
  url.searchParams.set("address", address);
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", "50");
  url.searchParams.set("sort", "desc");
  url.searchParams.set("apikey", apiKey);

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error(`${network} scan ${res.status}`);
  const data = (await res.json()) as { result?: Array<{ hash: string; from: string; to: string; value: string; tokenDecimal: string; tokenSymbol: string; blockNumber: string; confirmations: string }> };
  const rows = Array.isArray(data.result) ? data.result : [];
  return rows
    .filter((t) => t.to.toLowerCase() === address.toLowerCase())
    .map((t) => {
      const decimals = Number(t.tokenDecimal);
      const human = (Number(t.value) / 10 ** decimals).toFixed(6);
      return {
        txHash: t.hash,
        network,
        toAddress: t.to,
        fromAddress: t.from,
        amount: human,
        tokenSymbol: t.tokenSymbol,
        blockNumber: Number(t.blockNumber),
        confirmations: Number(t.confirmations),
        raw: { source: network === "ERC20" ? "etherscan" : "bscscan", tx: t },
      };
    });
}

/** Poll every active receiving wallet and process any new txs. */
export async function pollAllWallets() {
  const wallets = await prisma.receivingWallet.findMany({ where: { active: true } });
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // look back 24h
  const results: { network: CryptoNetwork; processed: number; errors: number }[] = [];

  for (const w of wallets) {
    let processed = 0;
    let errors = 0;
    try {
      const txs =
        w.network === "TRC20"
          ? await fetchTronTransfers(w.address, since)
          : await fetchEvmTransfers(w.address, w.network);
      for (const tx of txs) {
        try {
          await processTransaction(tx);
          processed++;
        } catch (err) {
          errors++;
          await prisma.auditLog.create({
            data: { action: "TX_PROCESS_ERROR", target: tx.txHash, meta: { error: String(err) } },
          }).catch(() => {});
        }
      }
    } catch (err) {
      errors++;
      await prisma.auditLog.create({
        data: { action: "MONITOR_POLL_ERROR", target: w.id, meta: { network: w.network, error: String(err) } },
      }).catch(() => {});
    }
    results.push({ network: w.network, processed, errors });
  }

  return results;
}
