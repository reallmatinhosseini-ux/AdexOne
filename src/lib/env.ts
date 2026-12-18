/**
 * Environment flags — single source of truth.
 * DEMO_MODE kicks in automatically when there's no database configured,
 * so the app stays fully browsable on Vercel without any setup.
 */

export const env = {
  demo: !process.env.DATABASE_URL,
  hasDb: !!process.env.DATABASE_URL,
  hasTron: !!process.env.TRONGRID_API_KEY,
  hasEth: !!process.env.ETHERSCAN_API_KEY,
  hasBsc: !!process.env.BSCSCAN_API_KEY,
  appUrl: process.env.APP_URL ?? "http://localhost:3000",
};

/** Suggested random CRON_SECRET we baked into the repo for first-run convenience. */
export const DEFAULT_CRON_SECRET = "adex_cron_7a3f9e2b1c8d6a4f5e9b2c7d8a1f3e6b";
