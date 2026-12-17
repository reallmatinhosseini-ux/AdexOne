/* ============================================================
   Social layer — people directory, feed, conversations.
   Connects leaderboards ↔ profiles ↔ feed ↔ inbox ↔ communities.
   ============================================================ */

export interface Person {
  name: string;
  handle: string;
  country: string;
  flag: string;
  verified: boolean;
  title: string;
  bio: string;
  experience: string;
  joined: string;
  followers: number;
  following: number;
  gain: number;
  winRate: number;
  trades: number;
  consistency: number;
  tier: string;
  communities: string[];
  cover: [string, string];
  isMe?: boolean;
  isFollowing?: boolean;
}

export const people: Record<string, Person> = {
  ethan_reynolds: { name: "Ethan Reynolds", handle: "ethan_reynolds", country: "United Kingdom", flag: "🇬🇧", verified: true, title: "Funded Forex Trader", bio: "ICT concepts · London & NY sessions. 3 years full-time, trading funded capital with strict risk.", experience: "3 years", joined: "Mar 2024", followers: 2840, following: 186, gain: 34.6, winRate: 62, trades: 148, consistency: 91, tier: "Expert", communities: ["UK Traders Hub", "Funded Traders Guild"], cover: ["#1e293b", "#0c0c0e"], isMe: true },
  kenji_fx: { name: "Kenji Nakamura", handle: "kenji_fx", country: "Japan", flag: "🇯🇵", verified: true, title: "#1 Trader Worldwide", bio: "Price action purist. 7 years trading the Tokyo & London overlap. Consistency over everything.", experience: "7 years", joined: "Jan 2023", followers: 48200, following: 92, gain: 148.2, winRate: 71, trades: 342, consistency: 97, tier: "Legend", communities: ["Japan FX Society"], cover: ["#7f1d1d", "#0c0c0e"], isFollowing: true },
  sofia_m: { name: "Sofia Marino", handle: "sofia_m", country: "Italy", flag: "🇮🇹", verified: true, title: "Smart Money Educator", bio: "SMC & liquidity. Running Apex Mentorship. Transparency is the whole point.", experience: "5 years", joined: "Jun 2023", followers: 31400, following: 210, gain: 142.8, winRate: 67, trades: 128, consistency: 96, tier: "Legend", communities: ["Apex Mentorship", "London Session Lab"], cover: ["#581c87", "#0c0c0e"] },
  danfx: { name: "Daniel Okafor", handle: "danfx", country: "Nigeria", flag: "🇳🇬", verified: true, title: "Prop Firm Trader", bio: "Funded across 4 firms. Risk-first. Lagos → the world.", experience: "4 years", joined: "Sep 2023", followers: 12800, following: 340, gain: 118.2, winRate: 61, trades: 96, consistency: 90, tier: "Master", communities: ["Funded Traders Guild"], cover: ["#14532d", "#0c0c0e"], isFollowing: true },
  lenak: { name: "Lena Kowalski", handle: "lenak", country: "Poland", flag: "🇵🇱", verified: true, title: "Swing Trader & Coach", bio: "Patience pays. Weekly swing setups + trading psychology.", experience: "6 years", joined: "Feb 2023", followers: 18600, following: 150, gain: 94.8, winRate: 59, trades: 164, consistency: 90, tier: "Master", communities: ["London Session Lab"], cover: ["#7c2d12", "#0c0c0e"] },
  meilin: { name: "Mei Lin", handle: "meilin", country: "Singapore", flag: "🇸🇬", verified: true, title: "Crypto Scalper", bio: "High-frequency crypto. Data-driven. No emotions, only stats.", experience: "4 years", joined: "May 2023", followers: 22100, following: 88, gain: 112.6, winRate: 65, trades: 154, consistency: 91, tier: "Expert", communities: ["Singapore Scalpers"], cover: ["#831843", "#0c0c0e"] },
  mwebb: { name: "Marcus Webb", handle: "mwebb", country: "United States", flag: "🇺🇸", verified: true, title: "Indices Day Trader", bio: "NAS100 & US30 specialist. Backtest everything.", experience: "5 years", joined: "Apr 2023", followers: 9400, following: 420, gain: 87.3, winRate: 55, trades: 142, consistency: 82, tier: "Expert", communities: ["USA Day Traders"], cover: ["#312e81", "#0c0c0e"] },
};

export const peopleList = Object.values(people);
export function getPerson(handle: string): Person | undefined {
  return people[handle];
}

export interface FeedPost {
  id: string;
  handle: string;
  time: string;
  type: "text" | "trade" | "achievement" | "milestone";
  text: string;
  symbol?: string;
  direction?: "long" | "short";
  rMultiple?: number;
  pnl?: number;
  achievement?: string;
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
  tag?: string;
}

export const feedPosts: FeedPost[] = [
  { id: "p1", handle: "kenji_fx", time: "18m", type: "trade", text: "USD/JPY short off the Tokyo session high. Waited for the liquidity sweep then the clean break of structure. Held to target — textbook.", symbol: "USD/JPY", direction: "short", rMultiple: 3.4, pnl: 4120, likes: 842, comments: 73, shares: 41, tag: "Trade" },
  { id: "p2", handle: "sofia_m", time: "1h", type: "text", text: "Reminder: your win rate means nothing without your risk-reward. I'd rather be right 45% of the time at 3R than 70% at 0.5R. Stop optimizing for being right. Optimize for being paid.", likes: 1240, comments: 156, shares: 203, tag: "Insight" },
  { id: "p3", handle: "danfx", time: "2h", type: "achievement", text: "Just passed my 4th funded challenge 🎯 $200K in buying power now. The 30-min cooldown rule changed my career.", achievement: "Funded ×4", likes: 2130, comments: 284, shares: 92, tag: "Milestone" },
  { id: "p4", handle: "meilin", time: "3h", type: "trade", text: "BTC scalp — 14 trades today, 11 green. Slow and mechanical. The edge is in the repetition, not the home runs.", symbol: "BTC/USDT", direction: "long", rMultiple: 1.2, pnl: 1840, likes: 560, comments: 38, shares: 12, tag: "Trade" },
  { id: "p5", handle: "lenak", time: "5h", type: "text", text: "Red day today. Logged it honestly, took the loss, closed the laptop. Tomorrow is a new setup. Discipline isn't glamorous but it compounds.", likes: 980, comments: 124, shares: 47, tag: "Psychology" },
  { id: "p6", handle: "mwebb", time: "7h", type: "milestone", text: "200 backtested NAS100 setups logged. Order block + liquidity sweep confluence = 68% win rate in the London session. Sharing the full dataset with USA Day Traders this week.", likes: 1510, comments: 198, shares: 167, tag: "Research" },
];

export interface Conversation {
  id: string;
  handle: string;
  unread: number;
  time: string;
  request?: boolean;
  messages: { from: "me" | "them"; text: string; time: string }[];
}

export const conversations: Conversation[] = [
  { id: "c1", handle: "sofia_m", unread: 2, time: "4m", messages: [
    { from: "them", text: "Hey Ethan — loved your EUR/USD breakdown in the UK hub 👏", time: "10:21" },
    { from: "me", text: "Thanks Sofia! Been refining that FVG retest entry for months.", time: "10:24" },
    { from: "them", text: "It shows. Would you be open to doing a guest session in Apex Mentorship?", time: "10:25" },
    { from: "them", text: "My members would get a lot from your risk framework.", time: "10:25" },
  ] },
  { id: "c2", handle: "danfx", unread: 0, time: "1h", messages: [
    { from: "them", text: "Congrats on hitting top 10 worldwide 🔥", time: "09:02" },
    { from: "me", text: "Appreciate it man! You're right behind me 😅", time: "09:10" },
    { from: "them", text: "Not for long 😂 let's run that consistency cup", time: "09:11" },
  ] },
  { id: "c3", handle: "meilin", unread: 0, time: "Yesterday", messages: [
    { from: "them", text: "What timeframe are you using for the sweep confirmation?", time: "Yesterday" },
    { from: "me", text: "5m for confirmation, 15m for bias.", time: "Yesterday" },
  ] },
  { id: "c4", handle: "mwebb", unread: 1, time: "2d", request: true, messages: [
    { from: "them", text: "Hey! Saw you're in Funded Traders Guild. Mind if I ask about your prop firm setup?", time: "2d" },
  ] },
];

export const suggestedTraders = ["kenji_fx", "sofia_m", "meilin", "mwebb"];
export const trendingTopics = [
  { tag: "LondonOpen", posts: "2,840 posts" },
  { tag: "FundedChallenge", posts: "1,920 posts" },
  { tag: "RiskManagement", posts: "1,540 posts" },
  { tag: "ICTConcepts", posts: "1,210 posts" },
  { tag: "ConsistencyCup", posts: "980 posts" },
];

// Bold mode — the user's own hype phrases (shown one at a time)
export const hypeLines = [
  "YOU FUCKING GOT THIS.",
  "YOU'RE BUILT DIFFERENT.",
  "STAY FUCKING CONSISTENT.",
  "NO FUCKING EXCUSES.",
  "TRUST THE FUCKING PROCESS.",
  "ONE MORE FUCKING WIN.",
  "YOU'RE THE FUCKING STANDARD.",
  "BE FUCKING UNSTOPPABLE.",
  "PROVE THAT YOU FUCKING CAN.",
  "KEEP FUCKING SHOWING UP.",
];

// Clean mode — same energy, no profanity
export const motivationalLines = [
  "You've got this.",
  "You're built different.",
  "Stay consistent.",
  "No excuses.",
  "Trust the process.",
  "One more clean win.",
  "You're the standard.",
  "Be unstoppable.",
  "Prove that you can.",
  "Keep showing up.",
];
