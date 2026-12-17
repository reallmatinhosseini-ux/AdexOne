/* ============================================================
   ADEX ONE — Mock data layer
   Deterministic, seeded generation so SSR & client match.
   Swap these modules for API calls when the backend lands.
   ============================================================ */

export type Direction = "long" | "short";
export type TradeStatus = "win" | "loss" | "breakeven";
export type Session = "London" | "New York" | "Asia" | "Sydney";

export interface Trade {
  id: string;
  symbol: string;
  assetClass: "Forex" | "Crypto" | "Indices" | "Stocks" | "Commodities";
  direction: Direction;
  status: TradeStatus;
  openedAt: string; // ISO
  closedAt: string;
  entry: number;
  exit: number;
  stopLoss: number;
  takeProfit: number;
  size: number;
  pnl: number;
  rMultiple: number;
  riskPct: number;
  fees: number;
  strategy: string;
  setup: string;
  session: Session;
  tags: string[];
  emotion: "Calm" | "Confident" | "Anxious" | "FOMO" | "Disciplined" | "Revenge";
  rating: number; // 1-5 execution grade
  note: string;
  hasChart: boolean;
  account: string;
}

/* ---------- seeded PRNG ---------- */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(42);
const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
const between = (a: number, b: number) => a + rnd() * (b - a);

/* ---------- reference pools ---------- */
const SYMBOLS: { s: string; c: Trade["assetClass"]; px: number }[] = [
  { s: "EUR/USD", c: "Forex", px: 1.085 },
  { s: "GBP/USD", c: "Forex", px: 1.268 },
  { s: "USD/JPY", c: "Forex", px: 151.2 },
  { s: "XAU/USD", c: "Commodities", px: 2340 },
  { s: "BTC/USDT", c: "Crypto", px: 67500 },
  { s: "ETH/USDT", c: "Crypto", px: 3540 },
  { s: "SOL/USDT", c: "Crypto", px: 176 },
  { s: "NAS100", c: "Indices", px: 18600 },
  { s: "US30", c: "Indices", px: 39200 },
  { s: "SPX500", c: "Indices", px: 5240 },
  { s: "AAPL", c: "Stocks", px: 189 },
  { s: "TSLA", c: "Stocks", px: 184 },
];
const STRATEGIES = ["ICT Silver Bullet", "Breakout", "Trend Continuation", "Mean Reversion", "Order Block", "Liquidity Sweep", "Supply & Demand"];
const SETUPS = ["FVG Retest", "Break of Structure", "Double Top", "Bull Flag", "Range Reversal", "Session Open Drive", "Liquidity Grab"];
const TAGS = ["A+ setup", "News", "Scalp", "Swing", "High conviction", "Early entry", "Late entry", "Partial", "Runner", "Counter-trend"];
const EMOTIONS: Trade["emotion"][] = ["Calm", "Confident", "Anxious", "FOMO", "Disciplined", "Revenge"];
const SESSIONS: Session[] = ["London", "New York", "Asia", "Sydney"];
const ACCOUNTS = ["FTMO 100K", "Live · IC Markets", "Blueberry Funded"];

const NOTES = [
  "Waited for the London sweep then entered on the FVG retest. Textbook execution, held to target.",
  "Entered too early before confirmation. Should have waited for the BOS. Trimmed risk after.",
  "Clean trend continuation off the 15m order block. Moved SL to BE at +1R.",
  "Revenge trade after the previous loss. No real setup — need to stop this pattern.",
  "News spike took me out before the move. Avoid trading 15m around high-impact releases.",
  "Scaled in on the liquidity grab, scaled out into the opposing block. Great R:R.",
  "Chop in the Asian session. Low volatility, should have skipped this one.",
];

/* ---------- generate trades (last ~120 days) ---------- */
function generateTrades(count: number): Trade[] {
  const trades: Trade[] = [];
  const now = new Date("2026-12-15T17:00:00Z").getTime();
  for (let i = 0; i < count; i++) {
    const sym = pick(SYMBOLS);
    const dir: Direction = rnd() > 0.45 ? "long" : "short";
    const winBias = rnd();
    const isWin = winBias > 0.4; // ~60% win rate
    const risk = between(0.5, 1.5);
    const rr = between(1.2, 3.4);
    const r = isWin ? rr * between(0.6, 1.05) : -between(0.4, 1.05);
    const status: TradeStatus = Math.abs(r) < 0.08 ? "breakeven" : r > 0 ? "win" : "loss";
    const riskUsd = 100000 * (risk / 100);
    const pnl = Math.round(riskUsd * r);
    const daysAgo = Math.floor((i / count) * 118) + Math.floor(rnd() * 2);
    const opened = now - daysAgo * 86400000 - Math.floor(between(0, 7)) * 3600000;
    const closed = opened + Math.floor(between(0.3, 9) * 3600000);
    const px = sym.px;
    const entry = +(px * (1 + between(-0.004, 0.004))).toFixed(sym.px > 100 ? 2 : 4);
    const slDist = px * between(0.002, 0.009);
    const stop = dir === "long" ? entry - slDist : entry + slDist;
    const tp = dir === "long" ? entry + slDist * rr : entry - slDist * rr;
    const exit = status === "win" ? +(entry + (tp - entry) * between(0.75, 1)).toFixed(sym.px > 100 ? 2 : 4)
      : status === "loss" ? +(entry + (stop - entry) * between(0.8, 1.05)).toFixed(sym.px > 100 ? 2 : 4)
      : +(entry * (1 + between(-0.0005, 0.0005))).toFixed(sym.px > 100 ? 2 : 4);

    trades.push({
      id: `T-${(10492 - i).toString()}`,
      symbol: sym.s,
      assetClass: sym.c,
      direction: dir,
      status,
      openedAt: new Date(opened).toISOString(),
      closedAt: new Date(closed).toISOString(),
      entry,
      exit,
      stopLoss: +stop.toFixed(sym.px > 100 ? 2 : 4),
      takeProfit: +tp.toFixed(sym.px > 100 ? 2 : 4),
      size: +between(0.2, 3.5).toFixed(2),
      pnl,
      rMultiple: +r.toFixed(2),
      riskPct: +risk.toFixed(2),
      fees: Math.round(between(2, 18)),
      strategy: pick(STRATEGIES),
      setup: pick(SETUPS),
      session: pick(SESSIONS),
      tags: Array.from(new Set([pick(TAGS), pick(TAGS)])).slice(0, rnd() > 0.5 ? 2 : 1),
      emotion: isWin ? pick(["Calm", "Confident", "Disciplined"] as Trade["emotion"][]) : pick(EMOTIONS),
      rating: isWin ? Math.round(between(3.5, 5)) : Math.round(between(1.5, 4)),
      note: pick(NOTES),
      hasChart: rnd() > 0.25,
      account: pick(ACCOUNTS),
    });
  }
  return trades.sort((a, b) => +new Date(b.closedAt) - +new Date(a.closedAt));
}

export const trades = generateTrades(148);

/* ---------- derived KPIs ---------- */
export function computeStats(list: Trade[] = trades) {
  const wins = list.filter((t) => t.status === "win");
  const losses = list.filter((t) => t.status === "loss");
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  const netPnl = list.reduce((s, t) => s + t.pnl, 0);
  const totalR = list.reduce((s, t) => s + t.rMultiple, 0);
  return {
    netPnl,
    totalTrades: list.length,
    winRate: (wins.length / list.length) * 100,
    profitFactor: grossLoss === 0 ? grossWin : grossWin / grossLoss,
    avgR: totalR / list.length,
    expectancy: netPnl / list.length,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
    bestTrade: Math.max(...list.map((t) => t.pnl)),
    worstTrade: Math.min(...list.map((t) => t.pnl)),
    totalR,
    wins: wins.length,
    losses: losses.length,
    breakeven: list.filter((t) => t.status === "breakeven").length,
    grossWin,
    grossLoss,
  };
}

export const stats = computeStats();

/* ---------- equity curve ---------- */
export function equityCurve(list: Trade[] = trades, start = 100000) {
  const ordered = [...list].sort((a, b) => +new Date(a.closedAt) - +new Date(b.closedAt));
  let bal = start;
  let peak = start;
  const points = ordered.map((t) => {
    bal += t.pnl;
    peak = Math.max(peak, bal);
    return {
      date: t.closedAt.slice(0, 10),
      balance: Math.round(bal),
      drawdown: +(((bal - peak) / peak) * 100).toFixed(2),
      pnl: t.pnl,
    };
  });
  return [{ date: ordered[0]?.closedAt.slice(0, 10) ?? "", balance: start, drawdown: 0, pnl: 0 }, ...points];
}

export const equity = equityCurve();
export const maxDrawdown = Math.min(...equity.map((e) => e.drawdown));

/* ---------- calendar (daily pnl) ---------- */
export function dailyPnl(list: Trade[] = trades) {
  const map = new Map<string, { pnl: number; trades: number }>();
  list.forEach((t) => {
    const d = t.closedAt.slice(0, 10);
    const cur = map.get(d) ?? { pnl: 0, trades: 0 };
    cur.pnl += t.pnl;
    cur.trades += 1;
    map.set(d, cur);
  });
  return map;
}
export const calendar = dailyPnl();

/* ---------- breakdowns ---------- */
export function breakdownBy<K extends keyof Trade>(key: K, list: Trade[] = trades) {
  const map = new Map<string, { pnl: number; trades: number; wins: number }>();
  list.forEach((t) => {
    const k = String(t[key]);
    const cur = map.get(k) ?? { pnl: 0, trades: 0, wins: 0 };
    cur.pnl += t.pnl;
    cur.trades += 1;
    if (t.status === "win") cur.wins += 1;
    map.set(k, cur);
  });
  return Array.from(map.entries())
    .map(([name, v]) => ({ name, ...v, winRate: (v.wins / v.trades) * 100 }))
    .sort((a, b) => b.pnl - a.pnl);
}

/* ---------- current user ---------- */
export const currentUser = {
  name: "Ethan Reynolds",
  handle: "ethan_reynolds",
  email: "ethan@adex.one",
  title: "Funded Forex Trader",
  bio: "ICT concepts · London & NY sessions. 3 years full-time. Trading funded capital with strict risk.",
  location: "London, UK",
  joined: "Mar 2024",
  avatar: undefined as string | undefined,
  verified: true,
  plan: "Pro",
  followers: 2840,
  following: 186,
  badges: ["Verified", "Top 1% Consistency", "90-Day Streak", "Funded"],
};

/* ---------- connected accounts ---------- */
export interface Account {
  id: string;
  broker: string;
  platform: "MetaTrader 5" | "MetaTrader 4" | "cTrader" | "Binance";
  login: string;
  type: "Funded" | "Live" | "Demo";
  balance: number;
  equity: number;
  currency: string;
  leverage: string;
  status: "synced" | "syncing" | "error";
  verified: boolean;
  visibility: "public" | "private";
  lastSync: string;
  openPositions: number;
  gainPct: number;
}
export const accounts: Account[] = [
  { id: "a1", broker: "FTMO", platform: "MetaTrader 5", login: "5109****", type: "Funded", balance: 112480, equity: 113920, currency: "USD", leverage: "1:100", status: "synced", verified: true, visibility: "public", lastSync: "2 min ago", openPositions: 2, gainPct: 12.48 },
  { id: "a2", broker: "IC Markets", platform: "cTrader", login: "4471****", type: "Live", balance: 28640, equity: 28210, currency: "USD", leverage: "1:30", status: "synced", verified: true, visibility: "public", lastSync: "5 min ago", openPositions: 1, gainPct: 8.32 },
  { id: "a3", broker: "Blueberry", platform: "MetaTrader 4", login: "2290****", type: "Funded", balance: 49870, equity: 49870, currency: "USD", leverage: "1:100", status: "syncing", verified: false, visibility: "private", lastSync: "syncing…", openPositions: 0, gainPct: -0.26 },
  { id: "a4", broker: "Binance", platform: "Binance", login: "ethan.r", type: "Live", balance: 15320, equity: 16104, currency: "USDT", leverage: "1:20", status: "error", verified: false, visibility: "private", lastSync: "Failed · 1h ago", openPositions: 3, gainPct: 24.1 },
];

/* ---------- AI insights ---------- */
export const aiInsights = [
  { id: "i1", type: "pattern", tone: "negative", title: "Revenge trading after losses", body: "After a losing trade, your next-trade win rate drops to 38% (vs 61% baseline). You take the next trade within 14 min on average — 2.3× faster than usual.", action: "Set a 30-min cooldown rule", impact: "Est. +$3,200 / quarter" },
  { id: "i2", type: "strength", tone: "positive", title: "London session is your edge", body: "Your London-session trades carry a 2.9 profit factor and 68% win rate — far above your New York (1.4 PF) performance. Consider sizing up here.", action: "Review NY session filters", impact: "72% of net P&L" },
  { id: "i3", type: "risk", tone: "warning", title: "Position sizing drifts up on tilt", body: "On days with 2+ losses, your average risk per trade rises from 0.9% to 1.6%. This is the opposite of what your rules prescribe.", action: "Enable max-risk guardrail", impact: "Protects drawdown" },
  { id: "i4", type: "pattern", tone: "info", title: "Early entries cost you R", body: "Trades tagged 'Early entry' underperform by -0.7R on average. Waiting for break-of-structure confirmation would have flipped 11 losers.", action: "Study confirmation checklist", impact: "-0.7R avg" },
];

export const aiReports = [
  { id: "r1", period: "This week", title: "Weekly Performance Review", date: "Dec 8–14", pnl: 4820, trades: 14, winRate: 64, grade: "A-", summary: "Strong discipline in London. Two revenge trades on Wednesday cost you the week's best grade." },
  { id: "r2", period: "Last week", title: "Weekly Performance Review", date: "Dec 1–7", pnl: -1240, trades: 11, winRate: 45, grade: "C+", summary: "Choppy conditions. Over-traded the Asian session against your own stats." },
  { id: "r3", period: "November", title: "Monthly Intelligence Report", date: "Nov 2026", pnl: 12640, trades: 58, winRate: 62, grade: "A", summary: "Best month of the quarter. Order-block setups drove 70% of profit." },
];

/* ---------- communities ---------- */
export interface Community {
  id: string;
  name: string;
  handle: string;
  members: number;
  verified: boolean;
  avgWin: number;
  visibility: "public" | "private";
  role?: "owner" | "admin" | "member";
  description: string;
  color: string;
  online: number;
}
export const communities: Community[] = [
  { id: "c1", name: "Apex Mentorship", handle: "apex", members: 1240, verified: true, avgWin: 61, visibility: "public", role: "owner", description: "ICT & SMC concepts. Verified members only, full transparency on P&L.", color: "#12c47f", online: 184 },
  { id: "c2", name: "London Session Lab", handle: "london-lab", members: 860, verified: true, avgWin: 58, visibility: "public", role: "admin", description: "Pure London open playbooks and live breakdowns.", color: "#5b94ff", online: 92 },
  { id: "c3", name: "Funded Traders Guild", handle: "ftg", members: 3410, verified: true, avgWin: 55, visibility: "public", role: "member", description: "For prop-firm funded traders. Challenges, payouts, and accountability.", color: "#a78bfa", online: 410 },
  { id: "c4", name: "Crypto Scalpers", handle: "cryptoscalp", members: 2190, verified: false, avgWin: 49, visibility: "public", role: "member", description: "High-frequency crypto scalping. Not for the faint-hearted.", color: "#ffb547", online: 221 },
];

export const communityMembers = [
  { name: "Sofia Marino", handle: "sofia_m", pnl30: 14.2, winRate: 67, trades: 42, verified: true, role: "admin" },
  { name: "Daniel Okafor", handle: "danfx", pnl30: 11.8, winRate: 61, trades: 38, verified: true, role: "member" },
  { name: "Lena Kowalski", handle: "lenak", pnl30: 9.4, winRate: 59, trades: 51, verified: true, role: "moderator" },
  { name: "Marcus Webb", handle: "mwebb", pnl30: 7.1, winRate: 55, trades: 29, verified: true, role: "member" },
  { name: "Aya Tanaka", handle: "aya_t", pnl30: 6.3, winRate: 63, trades: 33, verified: false, role: "member" },
  { name: "Rafael Costa", handle: "rafc", pnl30: 4.9, winRate: 52, trades: 47, verified: true, role: "member" },
  { name: "Priya Nair", handle: "priyan", pnl30: 3.2, winRate: 58, trades: 25, verified: true, role: "member" },
  { name: "Tom Bauer", handle: "tombauer", pnl30: -2.1, winRate: 44, trades: 36, verified: false, role: "member" },
];

/* ---------- leaderboard ---------- */
export const leaderboard = [
  { rank: 1, name: "Sofia Marino", handle: "sofia_m", gain: 42.8, winRate: 67, trades: 128, consistency: 94, verified: true, change: 0 },
  { rank: 2, name: "Jason Park", handle: "jpark", gain: 38.1, winRate: 59, trades: 211, consistency: 88, verified: true, change: 2 },
  { rank: 3, name: "Ethan Reynolds", handle: "ethan_reynolds", gain: 34.6, winRate: 62, trades: 148, consistency: 91, verified: true, change: -1, isMe: true },
  { rank: 4, name: "Daniel Okafor", handle: "danfx", gain: 31.2, winRate: 61, trades: 96, consistency: 85, verified: true, change: 1 },
  { rank: 5, name: "Lena Kowalski", handle: "lenak", gain: 29.7, winRate: 58, trades: 164, consistency: 90, verified: true, change: -2 },
  { rank: 6, name: "Marcus Webb", handle: "mwebb", gain: 26.4, winRate: 55, trades: 142, consistency: 82, verified: true, change: 0 },
  { rank: 7, name: "Aya Tanaka", handle: "aya_t", gain: 24.9, winRate: 63, trades: 88, consistency: 87, verified: false, change: 3 },
  { rank: 8, name: "Rafael Costa", handle: "rafc", gain: 22.1, winRate: 52, trades: 198, consistency: 79, verified: true, change: -1 },
  { rank: 9, name: "Priya Nair", handle: "priyan", gain: 19.8, winRate: 58, trades: 74, consistency: 84, verified: true, change: 1 },
  { rank: 10, name: "Tom Bauer", handle: "tombauer", gain: 17.3, winRate: 49, trades: 156, consistency: 71, verified: false, change: -3 },
];

/* ---------- competitions ---------- */
export const competitions = [
  { id: "cmp1", name: "December Consistency Cup", status: "live", prize: "$10,000", participants: 1840, ends: "16 days left", metric: "Risk-adjusted return", joined: true, rank: 3, color: "#12c47f" },
  { id: "cmp2", name: "Funded Challenge Sprint", status: "live", prize: "100K Funded Account", participants: 920, ends: "4 days left", metric: "Highest consistency", joined: false, color: "#a78bfa" },
  { id: "cmp3", name: "London Open Masters", status: "upcoming", prize: "$5,000", participants: 310, ends: "Starts Jan 2", metric: "London-session P&L", joined: false, color: "#5b94ff" },
  { id: "cmp4", name: "November Scalp Series", status: "ended", prize: "$7,500", participants: 2210, ends: "Ended Nov 30", metric: "Net R-multiple", joined: true, rank: 12, color: "#ffb547" },
];

/* ---------- activity feed ---------- */
export const activityFeed = [
  { id: "f1", user: "Sofia Marino", handle: "sofia_m", verified: true, action: "shared a trade", detail: "XAU/USD · +3.2R", time: "12m", pnl: 2140, symbol: "XAU/USD" },
  { id: "f2", user: "Daniel Okafor", handle: "danfx", verified: true, action: "hit a new equity high", detail: "FTMO 100K · +18.4%", time: "38m", pnl: 0, symbol: "" },
  { id: "f3", user: "Apex Mentorship", handle: "apex", verified: true, action: "posted a session recap", detail: "London Open · 5 setups", time: "1h", pnl: 0, symbol: "" },
  { id: "f4", user: "Lena Kowalski", handle: "lenak", verified: true, action: "shared a trade", detail: "EUR/USD · -1.0R", time: "2h", pnl: -480, symbol: "EUR/USD" },
  { id: "f5", user: "Marcus Webb", handle: "mwebb", verified: true, action: "joined", detail: "December Consistency Cup", time: "3h", pnl: 0, symbol: "" },
];

/* ---------- spark series + markets ---------- */
function series(seed: number, len = 26, drift = 0.8) {
  const r = mulberry32(seed);
  let v = 50;
  const out: number[] = [];
  for (let i = 0; i < len; i++) {
    v += (r() - 0.5) * 7 + drift;
    out.push(+v.toFixed(2));
  }
  return out;
}

export const kpiSparks = {
  netPnl: series(101, 26, 1.1),
  winRate: series(102, 26, 0.4),
  profitFactor: series(103, 26, 0.5),
  avgR: series(104, 26, -0.5),
  drawdown: series(105, 26, -0.3),
};

export interface Market {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
  series: number[];
}
export const markets: Market[] = [
  { symbol: "BTC/USDT", name: "Bitcoin", price: 67512.4, changePct: 1.24, series: series(11, 24, 0.9) },
  { symbol: "ETH/USDT", name: "Ethereum", price: 3542.18, changePct: -2.01, series: series(12, 24, -0.9) },
  { symbol: "EUR/USD", name: "Euro", price: 1.0852, changePct: 0.18, series: series(13, 24, 0.4) },
  { symbol: "XAU/USD", name: "Gold", price: 2341.6, changePct: 0.92, series: series(14, 24, 0.7) },
  { symbol: "NAS100", name: "Nasdaq 100", price: 18642.3, changePct: 1.44, series: series(15, 24, 1.0) },
  { symbol: "SOL/USDT", name: "Solana", price: 176.42, changePct: -3.44, series: series(16, 24, -1.1) },
];

/* ---------- global competitive ecosystem ---------- */
export interface GlobalTrader {
  rank: number;
  name: string;
  handle: string;
  country: string;
  flag: string;
  gain: number;
  winRate: number;
  trades: number;
  consistency: number;
  streak: number;
  verified: boolean;
  change: number;
  tier: "Legend" | "Master" | "Expert" | "Pro";
  isMe?: boolean;
}

export const globalTraders: GlobalTrader[] = [
  { rank: 1, name: "Kenji Nakamura", handle: "kenji_fx", country: "Japan", flag: "🇯🇵", gain: 148.2, winRate: 71, trades: 342, consistency: 97, streak: 23, verified: true, change: 1, tier: "Legend" },
  { rank: 2, name: "Sofia Marino", handle: "sofia_m", country: "Italy", flag: "🇮🇹", gain: 142.8, winRate: 67, trades: 128, consistency: 96, streak: 18, verified: true, change: 0, tier: "Legend" },
  { rank: 3, name: "Lucas Silva", handle: "lucasfx", country: "Brazil", flag: "🇧🇷", gain: 131.4, winRate: 64, trades: 211, consistency: 93, streak: 11, verified: true, change: 2, tier: "Master" },
  { rank: 4, name: "Emma Thompson", handle: "emmat", country: "United Kingdom", flag: "🇬🇧", gain: 124.9, winRate: 63, trades: 176, consistency: 92, streak: 9, verified: true, change: -1, tier: "Master" },
  { rank: 5, name: "Daniel Okafor", handle: "danfx", country: "Nigeria", flag: "🇳🇬", gain: 118.2, winRate: 61, trades: 96, consistency: 90, streak: 14, verified: true, change: 3, tier: "Master" },
  { rank: 6, name: "Mei Lin", handle: "meilin", country: "Singapore", flag: "🇸🇬", gain: 112.6, winRate: 65, trades: 154, consistency: 91, streak: 7, verified: true, change: -2, tier: "Expert" },
  { rank: 7, name: "Carlos Mendez", handle: "carlosm", country: "Spain", flag: "🇪🇸", gain: 108.3, winRate: 59, trades: 203, consistency: 88, streak: 5, verified: true, change: 1, tier: "Expert" },
  { rank: 8, name: "Ethan Reynolds", handle: "ethan_reynolds", country: "United Kingdom", flag: "🇬🇧", gain: 104.6, winRate: 62, trades: 148, consistency: 91, streak: 12, verified: true, change: 4, tier: "Expert", isMe: true },
  { rank: 9, name: "Aya Tanaka", handle: "aya_t", country: "Japan", flag: "🇯🇵", gain: 99.1, winRate: 63, trades: 88, consistency: 87, streak: 6, verified: false, change: -1, tier: "Pro" },
  { rank: 10, name: "Liam O'Brien", handle: "liamob", country: "Ireland", flag: "🇮🇪", gain: 94.8, winRate: 58, trades: 167, consistency: 85, streak: 4, verified: true, change: 0, tier: "Pro" },
  { rank: 11, name: "Priya Nair", handle: "priyan", country: "India", flag: "🇮🇳", gain: 89.7, winRate: 60, trades: 74, consistency: 84, streak: 8, verified: true, change: 2, tier: "Pro" },
  { rank: 12, name: "Tom Bauer", handle: "tombauer", country: "Germany", flag: "🇩🇪", gain: 84.3, winRate: 55, trades: 156, consistency: 79, streak: 3, verified: false, change: -3, tier: "Pro" },
];

export const worldChampion = globalTraders[0];
export const traderOfWeek = { ...globalTraders[4], weekGain: 28.4, weekTrades: 19, weekWin: 74 };

export interface CountryRank {
  country: string;
  flag: string;
  traders: number;
  topTrader: string;
  topGain: number;
  avgWin: number;
  rank: number;
  change: number;
}
export const countryRanks: CountryRank[] = [
  { country: "Japan", flag: "🇯🇵", traders: 4820, topTrader: "Kenji Nakamura", topGain: 148.2, avgWin: 64, rank: 1, change: 0 },
  { country: "United Kingdom", flag: "🇬🇧", traders: 6140, topTrader: "Emma Thompson", topGain: 124.9, avgWin: 61, rank: 2, change: 1 },
  { country: "United States", flag: "🇺🇸", traders: 11240, topTrader: "Jordan Blake", topGain: 121.0, avgWin: 59, rank: 3, change: -1 },
  { country: "Brazil", flag: "🇧🇷", traders: 3920, topTrader: "Lucas Silva", topGain: 131.4, avgWin: 58, rank: 4, change: 2 },
  { country: "Singapore", flag: "🇸🇬", traders: 2110, topTrader: "Mei Lin", topGain: 112.6, avgWin: 63, rank: 5, change: 0 },
  { country: "Germany", flag: "🇩🇪", traders: 4360, topTrader: "Tom Bauer", topGain: 84.3, avgWin: 56, rank: 6, change: -2 },
  { country: "India", flag: "🇮🇳", traders: 8730, topTrader: "Priya Nair", topGain: 89.7, avgWin: 55, rank: 7, change: 3 },
  { country: "Nigeria", flag: "🇳🇬", traders: 2940, topTrader: "Daniel Okafor", topGain: 118.2, avgWin: 57, rank: 8, change: 1 },
];

/* ---------- achievements / milestones ---------- */
export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string; // lucide name handled in UI
  unlocked: boolean;
  progress: number; // 0-100
  rarity: "common" | "rare" | "epic" | "legendary";
}
export const achievements: Achievement[] = [
  { id: "ac1", name: "First Blood", desc: "Log your first trade", icon: "flag", unlocked: true, progress: 100, rarity: "common" },
  { id: "ac2", name: "90-Day Streak", desc: "Journal every trade for 90 days", icon: "flame", unlocked: true, progress: 100, rarity: "epic" },
  { id: "ac3", name: "Risk Master", desc: "100 trades within risk rules", icon: "shield", unlocked: true, progress: 100, rarity: "rare" },
  { id: "ac4", name: "Top 1% Consistency", desc: "Reach 90+ consistency score", icon: "target", unlocked: true, progress: 100, rarity: "legendary" },
  { id: "ac5", name: "Century", desc: "Close 100 winning trades", icon: "trophy", unlocked: false, progress: 78, rarity: "rare" },
  { id: "ac6", name: "Diamond Hands", desc: "Hold a +5R winner to target", icon: "gem", unlocked: false, progress: 60, rarity: "epic" },
  { id: "ac7", name: "Country Champion", desc: "Rank #1 in your country", icon: "crown", unlocked: false, progress: 42, rarity: "legendary" },
  { id: "ac8", name: "Mentor", desc: "Grow a community to 1,000 members", icon: "users", unlocked: false, progress: 24, rarity: "epic" },
];

/* ---------- country-based communities ---------- */
export interface CountryCommunity {
  id: string;
  name: string;
  country: string;
  flag: string;
  members: number;
  online: number;
  avgWin: number;
  weeklyActive: number;
  gradient: [string, string];
  verified: boolean;
  trending: boolean;
  champion: { name: string; handle: string; gain: number };
  joined?: boolean;
}
export const countryCommunities: CountryCommunity[] = [
  { id: "cc1", name: "UK Traders Hub", country: "United Kingdom", flag: "🇬🇧", members: 6140, online: 412, avgWin: 61, weeklyActive: 88, gradient: ["#1e3a8a", "#0c0c0e"], verified: true, trending: true, champion: { name: "Emma Thompson", handle: "emmat", gain: 124.9 }, joined: true },
  { id: "cc2", name: "Japan FX Society", country: "Japan", flag: "🇯🇵", members: 4820, online: 388, avgWin: 64, weeklyActive: 92, gradient: ["#7f1d1d", "#0c0c0e"], verified: true, trending: true, champion: { name: "Kenji Nakamura", handle: "kenji_fx", gain: 148.2 } },
  { id: "cc3", name: "Brasil Trading", country: "Brazil", flag: "🇧🇷", members: 3920, online: 301, avgWin: 58, weeklyActive: 79, gradient: ["#14532d", "#0c0c0e"], verified: true, trending: false, champion: { name: "Lucas Silva", handle: "lucasfx", gain: 131.4 } },
  { id: "cc4", name: "USA Day Traders", country: "United States", flag: "🇺🇸", members: 11240, online: 904, avgWin: 59, weeklyActive: 84, gradient: ["#312e81", "#0c0c0e"], verified: true, trending: true, champion: { name: "Jordan Blake", handle: "jblake", gain: 121.0 } },
  { id: "cc5", name: "India Traders League", country: "India", flag: "🇮🇳", members: 8730, online: 712, avgWin: 55, weeklyActive: 81, gradient: ["#7c2d12", "#0c0c0e"], verified: true, trending: true, champion: { name: "Priya Nair", handle: "priyan", gain: 89.7 } },
  { id: "cc6", name: "Singapore Scalpers", country: "Singapore", flag: "🇸🇬", members: 2110, online: 198, avgWin: 63, weeklyActive: 90, gradient: ["#831843", "#0c0c0e"], verified: true, trending: false, champion: { name: "Mei Lin", handle: "meilin", gain: 112.6 } },
];

/* ---------- pricing plans ---------- */
export interface Plan {
  id: string;
  name: string;
  price: number;
  tagline: string;
  features: string[];
  highlight: boolean;
  cta: string;
  accounts: string;
  current?: boolean;
}
export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 0,
    tagline: "For traders getting started",
    accounts: "1 connected account",
    features: ["Manual trade journal", "Basic analytics", "1 broker connection", "30-day trade history", "Community read access"],
    highlight: false,
    cta: "Get started",
  },
  {
    id: "pro",
    name: "Pro",
    price: 29,
    tagline: "For serious, consistent traders",
    accounts: "5 connected accounts",
    features: ["Everything in Starter", "Auto-sync (MT4/MT5/cTrader)", "Unlimited AI trade reviews", "Advanced analytics & reports", "Verified public profile", "Create 1 community", "Competition eligibility"],
    highlight: true,
    cta: "Start 14-day trial",
    current: true,
  },
  {
    id: "elite",
    name: "Elite",
    price: 79,
    tagline: "For educators & prop firms",
    accounts: "Unlimited accounts",
    features: ["Everything in Pro", "Unlimited communities", "Member management & roles", "Community analytics dashboard", "Host paid competitions", "Priority AI intelligence", "API access", "Dedicated support"],
    highlight: false,
    cta: "Start 14-day trial",
  },
];

export const pricingFaq = [
  { q: "Can I switch plans later?", a: "Yes — upgrade or downgrade anytime. Changes are prorated automatically." },
  { q: "How does broker sync work?", a: "We use read-only investor credentials. Adex ONE can never trade or withdraw — only read your history." },
  { q: "Is my data private?", a: "Your journal is private by default. You choose exactly what appears on your public profile and in communities." },
  { q: "Do you offer refunds?", a: "Every paid plan starts with a 14-day free trial. Cancel anytime before it ends and you won't be charged." },
];

/* ---------- community discussions ---------- */
export interface Discussion {
  id: string;
  author: string;
  handle: string;
  verified: boolean;
  role: string;
  time: string;
  title: string;
  body: string;
  likes: number;
  replies: number;
  tag: string;
  pinned?: boolean;
  liked?: boolean;
}
export const discussions: Discussion[] = [
  { id: "d1", author: "Sofia Marino", handle: "sofia_m", verified: true, role: "admin", time: "2h", title: "London Open playbook — this week's liquidity map", body: "Marked up the key levels for EUR/USD and GBP/USD. Watching the 08:00 sweep into the FVG. Full breakdown with charts inside — drop your bias below. 👇", likes: 128, replies: 34, tag: "Analysis", pinned: true },
  { id: "d2", author: "Daniel Okafor", handle: "danfx", verified: true, role: "member", time: "5h", title: "Hit my 3rd consecutive green week on the funded account", body: "Discipline is finally compounding. Sharing the exact risk rules that turned it around for me. The 30-min cooldown after a loss was the single biggest change.", likes: 86, replies: 21, tag: "Wins" },
  { id: "d3", author: "Lena Kowalski", handle: "lenak", verified: true, role: "moderator", time: "1d", title: "Psychology check-in: how do you reset after a red day?", body: "Curious what everyone does. For me it's journaling the emotion honestly and stepping away from the screen for an hour.", likes: 64, replies: 47, tag: "Psychology" },
  { id: "d4", author: "Marcus Webb", handle: "mwebb", verified: true, role: "member", time: "2d", title: "Order block + liquidity sweep confluence — backtest results", body: "Ran 200 setups on NAS100. 68% win rate when both conditions align in the London session. Thread with the data.", likes: 152, replies: 58, tag: "Strategy" },
];

export const communityRoles = ["owner", "admin", "moderator", "member"] as const;

export const pendingInvites = [
  { email: "james.liu@email.com", role: "member", sent: "2d ago" },
  { email: "priya.n@email.com", role: "moderator", sent: "5d ago" },
];

export const ticker = [
  { symbol: "BTC", price: "67,512", chg: 1.24 },
  { symbol: "ETH", price: "3,542", chg: -2.01 },
  { symbol: "SOL", price: "176.4", chg: -3.44 },
  { symbol: "EUR/USD", price: "1.0852", chg: 0.18 },
  { symbol: "GBP/USD", price: "1.2681", chg: 0.34 },
  { symbol: "XAU", price: "2,341", chg: 0.92 },
  { symbol: "NAS100", price: "18,642", chg: 1.44 },
  { symbol: "US30", price: "39,204", chg: 0.61 },
  { symbol: "USOIL", price: "78.12", chg: -0.88 },
];
