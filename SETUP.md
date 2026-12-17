# Adex ONE — Setup

A production-ready trading journal + intelligence + USDT subscription platform.
Frontend + backend + USDT on-chain payment matcher + admin dashboard, all in one Next.js app.

## 1. Clone & install
```bash
git clone https://github.com/reallmatinhosseini-ux/AdexOne.git
cd AdexOne
npm install
```

## 2. Provision Postgres
Any Postgres works. Easiest free options:
- **Neon** — https://neon.tech (recommended for Vercel)
- **Supabase** — https://supabase.com
- **Railway** — https://railway.app

Copy the connection string into `.env`:
```bash
cp .env.example .env
# edit .env, paste DATABASE_URL
```

## 3. Migrate & seed
```bash
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
```
This creates the tables, seeds the 3 plans (Starter free / Pro $29 / Elite $79) and the base achievements.

## 4. Create the first admin user
Register normally through the UI (`/register`), then flip the role in the DB:
```bash
npx prisma studio
# → users table → set role = ADMIN on your account
```
Then visit `/admin`.

## 5. Configure USDT receiving wallets
Go to `/admin/wallets` and enter the USDT addresses you want to receive payments at, per network:
- **TRC-20** (TRON) — cheapest fees, recommended default. Address starts with `T`.
- **ERC-20** (Ethereum) — most trusted. Address starts with `0x`.
- **BEP-20** (BNB Smart Chain) — low fees, less common. Address starts with `0x`.

You can use any wallet (Trust, Metamask, OKX, Binance, Ledger). These are *receiving* addresses only — we never touch the private key.

## 6. Configure blockchain monitors
Edit `.env` and add:
- `TRONGRID_API_KEY` — from https://www.trongrid.io (free tier works, required at scale)
- `ETHERSCAN_API_KEY` — from https://etherscan.io/apis (free)
- `BSCSCAN_API_KEY` — from https://bscscan.com/apis (free)

Only the networks you want to support need keys. TRC-20 can run without a TronGrid key at low volume but gets rate-limited quickly.

## 7. Enable the payment poller
The poller endpoint is `POST /api/payments/poll`. Set `CRON_SECRET` in `.env` and call it every 30–60s with:
```
Authorization: Bearer <CRON_SECRET>
```

On **Vercel**: add to `vercel.json`:
```json
{
  "crons": [
    { "path": "/api/payments/poll", "schedule": "*/1 * * * *" }
  ]
}
```
(Vercel cron automatically attaches the authorization header from env.)

You can also trigger it manually from the admin panel: `/admin/payments` → **Sync now**.

## 8. Deploy
```bash
git push         # Vercel auto-deploys from main
```
Set the same env vars in Vercel Project Settings → Environment Variables.

---

## USDT Payment Exception Handling — what we do with every tx

| Scenario | Handling |
|---|---|
| **Underpaid** | Invoice → `PARTIAL`. Stays open. User tops up to complete. Exception logged (low severity). |
| **Overpaid** | Invoice → `OVERPAID`. Subscription activated. Exception flagged for admin refund decision. |
| **Unmatched** | Tx saved with `UNMATCHED` status. High-severity exception for admin to reattach or refund. |
| **Duplicate** | Second detection of same `txHash` is a no-op. Safe for retries / race conditions. |
| **Wrong network** | Tx saved with `WRONG_NETWORK` status. High-severity exception — tokens recoverable only if admin has the key. |
| **Unconfirmed** | Invoice → `CONFIRMING`. Activation waits until `confirmations >= requiredConfs`. |
| **Expired + partial** | Invoice → `EXPIRED`. `REFUND_REQUIRED` exception created. |

### Guarantees
- **Nothing is dropped.** Every tx is persisted, including unknown and wrong-network ones.
- **No double-activation.** Subscription activation is idempotent (`activatedAt` gate).
- **No premature activation.** Activation only runs after invoice hits `PAID` or `OVERPAID`.
- **Everything audited.** `AuditLog` table records every state transition.

## Project layout
```
src/
  app/
    (auth)/        — login, register, forgot
    (app)/         — authenticated product (dashboard, journal, feed, inbox, …)
    (admin)/       — admin dashboard (overview, payments, users, wallets, audit)
    actions/       — Server Actions (auth, trades, admin, checkout)
    api/           — Route handlers (payments/poll)
  lib/
    db.ts          — Prisma client singleton
    auth.ts        — session management (opaque cookie + bcrypt)
    stats.ts       — real stats computed from user trades
    payments/
      invoice.ts   — invoice creation + unique-amount matching
      matcher.ts   — on-chain tx matcher (all 6 exception cases)
      monitor.ts   — TronGrid / Etherscan / BscScan pollers
prisma/
  schema.prisma    — full schema
  seed.ts          — plans + achievements seed
```

## What still needs you
- **Email verification + password reset emails** — scaffolded in `src/app/actions/auth.ts` as `requestPasswordReset`. Hook up Resend (or any SMTP) to send the link using the `VerificationToken` record it already creates.
- **Many pages still show mock data** (community, leaderboards, AI chat) — swap those reads to `prisma.*.findMany({ where: { userId }})`. The architecture is ready for every one.
