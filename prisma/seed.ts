import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Plans
  await prisma.plan.upsert({
    where: { tier: "STARTER" },
    create: {
      tier: "STARTER",
      name: "Starter",
      description: "For traders getting started.",
      priceMonthly: 0,
      priceYearly: 0,
      maxAccounts: 1,
      features: ["Manual trade journal", "Basic analytics", "1 broker connection", "30-day history", "Community read access"],
    },
    update: {},
  });
  await prisma.plan.upsert({
    where: { tier: "PRO" },
    create: {
      tier: "PRO",
      name: "Pro",
      description: "For serious, consistent traders.",
      priceMonthly: 2900, // $29.00 in cents
      priceYearly: 27900,
      maxAccounts: 5,
      features: ["Everything in Starter", "Auto-sync (MT4/MT5/cTrader)", "Unlimited AI reviews", "Advanced analytics", "Verified public profile", "1 community", "Competition eligibility"],
    },
    update: { priceMonthly: 2900, priceYearly: 27900 },
  });
  await prisma.plan.upsert({
    where: { tier: "ELITE" },
    create: {
      tier: "ELITE",
      name: "Elite",
      description: "For educators and prop firms.",
      priceMonthly: 7900,
      priceYearly: 75900,
      maxAccounts: 9999,
      features: ["Everything in Pro", "Unlimited communities", "Member management", "Community analytics", "Host paid competitions", "Priority AI", "API access"],
    },
    update: { priceMonthly: 7900, priceYearly: 75900 },
  });

  // Base achievements
  for (const a of [
    { key: "first_blood", name: "First Blood", description: "Log your first trade", icon: "flag", rarity: "common" },
    { key: "streak_90", name: "90-Day Streak", description: "Journal every trade for 90 days", icon: "flame", rarity: "epic" },
    { key: "risk_master", name: "Risk Master", description: "100 trades within risk rules", icon: "shield", rarity: "rare" },
    { key: "consistency_1pct", name: "Top 1% Consistency", description: "Reach 90+ consistency score", icon: "target", rarity: "legendary" },
    { key: "century", name: "Century", description: "Close 100 winning trades", icon: "trophy", rarity: "rare" },
    { key: "country_one", name: "Country Champion", description: "Rank #1 in your country", icon: "crown", rarity: "legendary" },
  ]) {
    await prisma.achievement.upsert({ where: { key: a.key }, create: a, update: a });
  }

  console.log("✓ Seed complete");
}

main().finally(() => prisma.$disconnect());
