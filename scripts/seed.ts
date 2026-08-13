// Brock Exchange — Neon Postgres seed script
// Run with: bun run scripts/seed.ts
//
// Populates: Assets, demo User (Alex Morgan), KYC, Wallets, Orders, BinaryTrades,
// Transactions, Notifications, RewardPoints, StaffUser.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Asset catalog — mirrors src/components/exchange/data.ts
const assets = [
  { symbol: "BTC",   name: "Bitcoin",      network: "Bitcoin",              color: "#f7931a", icon: "₿",  type: "currency",       decimals: 8, supply: "19.7M",  featured: true,  basePrice: 67420.55 },
  { symbol: "ETH",   name: "Ethereum",     network: "Ethereum (ERC-20)",    color: "#627eea", icon: "Ξ",  type: "smart_contract", decimals: 8, supply: "120.3M", featured: true,  basePrice: 3284.12 },
  { symbol: "SOL",   name: "Solana",       network: "Solana",               color: "#9945ff", icon: "◎",  type: "smart_contract", decimals: 8, supply: "458M",   featured: true,  basePrice: 178.94 },
  { symbol: "AVAX",  name: "Avalanche",    network: "Avalanche C-Chain",    color: "#e84142", icon: "▲",  type: "smart_contract", decimals: 8, supply: "410M",   featured: true,  basePrice: 38.21 },
  { symbol: "BNB",   name: "BNB",          network: "BSC",                  color: "#f3ba2f", icon: "⬡",  type: "currency",       decimals: 8, supply: "153M",   featured: false, basePrice: 612.45 },
  { symbol: "XRP",   name: "Ripple",       network: "XRP Ledger",           color: "#23292f", icon: "✕",  type: "currency",       decimals: 8, supply: "55.9B",  featured: false, basePrice: 0.5234 },
  { symbol: "ADA",   name: "Cardano",      network: "Cardano",              color: "#0033ad", icon: "₳",  type: "smart_contract", decimals: 8, supply: "35.4B",  featured: false, basePrice: 0.4521 },
  { symbol: "DOGE",  name: "Dogecoin",     network: "Dogecoin",             color: "#c2a633", icon: "Ð",  type: "meme",           decimals: 8, supply: "144B",   featured: true,  basePrice: 0.1245 },
  { symbol: "LINK",  name: "Chainlink",    network: "Ethereum (ERC-20)",    color: "#2a5ada", icon: "⬢",  type: "defi",           decimals: 8, supply: "626M",   featured: false, basePrice: 14.78 },
  { symbol: "MATIC", name: "Polygon",      network: "Polygon",              color: "#8247e5", icon: "⬟",  type: "smart_contract", decimals: 8, supply: "9.9B",   featured: false, basePrice: 0.6892 },
  { symbol: "DOT",   name: "Polkadot",     network: "Polkadot",             color: "#e6007a", icon: "●",  type: "smart_contract", decimals: 8, supply: "1.4B",   featured: false, basePrice: 6.42 },
  { symbol: "LTC",   name: "Litecoin",     network: "Litecoin",             color: "#345d9d", icon: "Ł",  type: "currency",       decimals: 8, supply: "74.5M",  featured: false, basePrice: 84.31 },
  { symbol: "UNI",   name: "Uniswap",      network: "Ethereum (ERC-20)",    color: "#ff007a", icon: "🦄", type: "defi",           decimals: 8, supply: "600M",   featured: false, basePrice: 9.84 },
  { symbol: "ATOM",  name: "Cosmos",       network: "Cosmos",               color: "#2e3148", icon: "⚛",  type: "smart_contract", decimals: 8, supply: "391M",   featured: false, basePrice: 8.15 },
  { symbol: "USDT",  name: "Tether",       network: "Multi-chain",          color: "#26a17b", icon: "₮",  type: "stablecoin",     decimals: 6, supply: "110B",   featured: false, basePrice: 1.0001 },
  { symbol: "USDC",  name: "USD Coin",     network: "Ethereum (ERC-20)",    color: "#2775ca", icon: "$",  type: "stablecoin",     decimals: 6, supply: "34B",    featured: false, basePrice: 0.9998 },
];

async function main() {
  console.log("🌱 Seeding Brock Exchange on Neon Postgres...\n");

  // 1. Assets
  console.log(`→ Upserting ${assets.length} assets...`);
  for (const a of assets) {
    await prisma.asset.upsert({
      where: { symbol: a.symbol },
      update: {
        name: a.name, network: a.network, color: a.color, icon: a.icon,
        type: a.type, decimals: a.decimals, supply: a.supply, featured: a.featured,
      },
      create: {
        symbol: a.symbol, name: a.name, network: a.network, color: a.color, icon: a.icon,
        type: a.type, decimals: a.decimals, supply: a.supply, featured: a.featured,
      },
    });
  }
  console.log(`   ✓ ${assets.length} assets upserted\n`);

  // 2. Demo user
  console.log("→ Creating demo user Alex Morgan...");
  const alex = await prisma.user.upsert({
    where: { email: "alex.morgan@brockexchange.quest" },
    update: {},
    create: {
      email: "alex.morgan@brockexchange.quest",
      emailVerified: true,
      phone: "+441234567890",
      phoneVerified: true,
      name: "Alex Morgan",
      country: "United Kingdom",
      tier: "Gold Trader",
      invitationCode: "BROCK-7K3M-XQ9P",
      avatarColor: "#f7b500",
      status: "active",
      twoFactorEnabled: true,
    },
  });
  console.log(`   ✓ User created: ${alex.id}\n`);

  // 3. KYC verification
  console.log("→ Creating KYC Tier 2 verification...");
  await prisma.kycVerification.upsert({
    where: { userId: alex.id },
    update: {},
    create: {
      userId: alex.id,
      level: "tier2",
      emailVerified: true,
      phoneVerified: true,
      identityVerified: true,
      addressVerified: true,
      selfieVerified: true,
      documentType: "passport",
      documentNumber: "GB1234567",
      submittedAt: new Date("2026-08-08"),
      reviewedAt: new Date("2026-08-09"),
      dailyLimitUsd: 100000,
      monthlyLimitUsd: 500000,
    },
  });
  console.log("   ✓ KYC Tier 2 verified\n");

  // 4. Wallets (mirror portfolio in data.ts)
  console.log("→ Creating wallets...");
  const holdings = [
    { symbol: "USDT",  total: 24850.32,  available: 21122.77, lockedInOrder: 3727.55, avgCostUsd: 1 },
    { symbol: "BTC",   total: 0.2845,    available: 0.2418,   lockedInOrder: 0.0427,  avgCostUsd: 61200.4 },
    { symbol: "ETH",   total: 4.123,     available: 3.5046,   lockedInOrder: 0.6184,  avgCostUsd: 2945.2 },
    { symbol: "SOL",   total: 84.5,      available: 71.825,   lockedInOrder: 12.675,  avgCostUsd: 142.8 },
    { symbol: "AVAX",  total: 320.0,     available: 272.0,    lockedInOrder: 48.0,    avgCostUsd: 35.1 },
    { symbol: "DOGE",  total: 18450.0,   available: 15682.5,  lockedInOrder: 2767.5,  avgCostUsd: 0.0982 },
    { symbol: "LINK",  total: 540.0,     available: 459.0,    lockedInOrder: 81.0,    avgCostUsd: 12.6 },
  ];
  for (const h of holdings) {
    const asset = await prisma.asset.findUnique({ where: { symbol: h.symbol } });
    if (!asset) continue;
    await prisma.wallet.upsert({
      where: { userId_assetId: { userId: alex.id, assetId: asset.id } },
      update: {
        total: h.total, available: h.available, lockedInOrder: h.lockedInOrder, avgCostUsd: h.avgCostUsd,
      },
      create: {
        userId: alex.id, assetId: asset.id, symbol: h.symbol,
        total: h.total, available: h.available, lockedInOrder: h.lockedInOrder, avgCostUsd: h.avgCostUsd,
      },
    });
  }
  console.log(`   ✓ ${holdings.length} wallets created\n`);

  // 5. Orders (3 open)
  console.log("→ Creating sample orders...");
  const btcAsset = await prisma.asset.findUnique({ where: { symbol: "BTC" } });
  const ethAsset = await prisma.asset.findUnique({ where: { symbol: "ETH" } });
  const solAsset = await prisma.asset.findUnique({ where: { symbol: "SOL" } });
  if (btcAsset && ethAsset && solAsset) {
    await prisma.order.createMany({
      data: [
        {
          userId: alex.id, assetId: btcAsset.id, symbol: "BTC",
          side: "buy", type: "limit", status: "open",
          price: 65000, amount: 0.05, filled: 0, totalUsd: 3250, feeUsd: 3.25,
        },
        {
          userId: alex.id, assetId: ethAsset.id, symbol: "ETH",
          side: "sell", type: "limit", status: "partial",
          price: 3400, amount: 1.0, filled: 0.3, totalUsd: 3400, feeUsd: 5.1,
          avgFillPrice: 3400,
        },
        {
          userId: alex.id, assetId: solAsset.id, symbol: "SOL",
          side: "buy", type: "market", status: "filled",
          amount: 10, filled: 10, totalUsd: 1789.4, feeUsd: 2.68,
          avgFillPrice: 178.94, filledAt: new Date("2026-08-11T22:04:00Z"),
        },
      ],
    });
    console.log("   ✓ 3 orders created\n");
  }

  // 6. Binary trades (mirror binaryHistory in data.ts)
  console.log("→ Creating binary options history...");
  const avaxAsset = await prisma.asset.findUnique({ where: { symbol: "AVAX" } });
  if (btcAsset && ethAsset && solAsset && avaxAsset) {
    await prisma.binaryTrade.createMany({
      data: [
        {
          userId: alex.id, assetId: ethAsset.id, pair: "ETH-USDT",
          direction: "up", stakeUsd: 500, payoutUsd: 925, multiplier: 1.85, durationSec: 60,
          entryPrice: 3278.4, exitPrice: 3289.1, result: "win", status: "settled",
          expiresAt: new Date("2026-08-12T11:15:00Z"), settledAt: new Date("2026-08-12T11:16:00Z"),
        },
        {
          userId: alex.id, assetId: avaxAsset.id, pair: "AVAX-USDT",
          direction: "down", stakeUsd: 500, payoutUsd: 0, multiplier: 1.85, durationSec: 60,
          entryPrice: 38.42, exitPrice: 38.51, result: "lose", status: "settled",
          expiresAt: new Date("2026-08-11T14:20:00Z"), settledAt: new Date("2026-08-11T14:21:00Z"),
        },
        {
          userId: alex.id, assetId: btcAsset.id, pair: "BTC-USDT",
          direction: "up", stakeUsd: 1000, payoutUsd: 2050, multiplier: 2.05, durationSec: 120,
          entryPrice: 67120.5, exitPrice: 67342.1, result: "win", status: "settled",
          expiresAt: new Date("2026-08-10T22:05:00Z"), settledAt: new Date("2026-08-10T22:07:00Z"),
        },
        {
          userId: alex.id, assetId: solAsset.id, pair: "SOL-USDT",
          direction: "down", stakeUsd: 300, payoutUsd: 555, multiplier: 1.85, durationSec: 30,
          entryPrice: 180.42, exitPrice: 179.18, result: "win", status: "settled",
          expiresAt: new Date("2026-08-10T18:48:00Z"), settledAt: new Date("2026-08-10T18:48:30Z"),
        },
        {
          userId: alex.id, assetId: btcAsset.id, pair: "DOGE-USDT",
          direction: "up", stakeUsd: 250, payoutUsd: 0, multiplier: 1.85, durationSec: 60,
          entryPrice: 0.1238, exitPrice: 0.1232, result: "lose", status: "settled",
          expiresAt: new Date("2026-08-09T21:12:00Z"), settledAt: new Date("2026-08-09T21:13:00Z"),
        },
      ],
    });
    console.log("   ✓ 5 binary trades created\n");
  }

  // 7. Transactions (mirror transactions in data.ts)
  console.log("→ Creating transaction history...");
  const usdtAsset = await prisma.asset.findUnique({ where: { symbol: "USDT" } });
  if (btcAsset && ethAsset && solAsset && usdtAsset) {
    await prisma.transaction.createMany({
      data: [
        { userId: alex.id, type: "deposit", assetId: usdtAsset.id, symbol: "USDT", amount: 5000, usdValue: 5000, status: "completed", txHash: "0x9f4a2b...8c1d", network: "Ethereum", completedAt: new Date("2026-08-12T14:22:00Z") },
        { userId: alex.id, type: "trade_buy", assetId: btcAsset.id, symbol: "BTC", amount: 0.05, usdValue: 3371.02, status: "completed", txHash: "0x7e2b9c...4af2", completedAt: new Date("2026-08-12T13:48:00Z") },
        { userId: alex.id, type: "binary_win", assetId: ethAsset.id, symbol: "ETH-USDT", amount: 1, usdValue: 1850, status: "completed", completedAt: new Date("2026-08-12T11:15:00Z") },
        { userId: alex.id, type: "trade_sell", assetId: solAsset.id, symbol: "SOL", amount: 20, usdValue: 3580, status: "completed", txHash: "0x3a8c1d...b9e7", completedAt: new Date("2026-08-11T22:04:00Z") },
        { userId: alex.id, type: "withdraw", assetId: usdtAsset.id, symbol: "USDT", amount: 1200, usdValue: 1200, status: "pending", txHash: "0x5d6e2f...a1c4", toAddress: "0x8b...4e2a", network: "Ethereum" },
        { userId: alex.id, type: "binary_loss", assetId: avaxAsset?.id ?? btcAsset.id, symbol: "AVAX-USDT", amount: 1, usdValue: 500, status: "completed", completedAt: new Date("2026-08-11T14:20:00Z") },
        { userId: alex.id, type: "trade_buy", assetId: solAsset.id, symbol: "DOGE", amount: 5000, usdValue: 615.5, status: "completed", txHash: "0x2f7e8a...c3d6", completedAt: new Date("2026-08-10T19:55:00Z") },
        { userId: alex.id, type: "kyc", symbol: null, amount: 0, usdValue: 0, status: "completed", completedAt: new Date("2026-08-09T10:12:00Z") },
        { userId: alex.id, type: "deposit", assetId: usdtAsset.id, symbol: "USDT", amount: 10000, usdValue: 10000, status: "completed", txHash: "0x8b3c1e...f27a", network: "Ethereum", completedAt: new Date("2026-08-08T09:45:00Z") },
        { userId: alex.id, type: "trade_buy", assetId: ethAsset.id, symbol: "ETH", amount: 1.2, usdValue: 3924.6, status: "completed", txHash: "0x1d4e5f...9ab2", completedAt: new Date("2026-08-07T16:30:00Z") },
      ],
    });
    console.log("   ✓ 10 transactions created\n");
  }

  // 8. Notifications (mirror notifications in data.ts)
  console.log("→ Creating notifications...");
  await prisma.notification.createMany({
    data: [
      { userId: alex.id, type: "price",    title: "BTC alert triggered",          body: "Bitcoin crossed $67,500 — your target price was hit.",               read: false, createdAt: new Date(Date.now() - 2 * 60 * 1000) },
      { userId: alex.id, type: "binary",   title: "Binary option settled",        body: "ETH-USDT UP expired — you won 925 USDT.",                            read: false, createdAt: new Date(Date.now() - 60 * 60 * 1000) },
      { userId: alex.id, type: "withdraw", title: "Withdrawal pending",           body: "1,200 USDT withdrawal is being processed.",                          read: false, createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000) },
      { userId: alex.id, type: "kyc",      title: "KYC approved",                 body: "Your Tier 2 verification is complete. Daily limit raised to 100k.",  read: true,  createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { userId: alex.id, type: "system",   title: "New listing: POL",             body: "Polygon (POL) is now listed for spot trading.",                      read: true,  createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { userId: alex.id, type: "deposit",  title: "Deposit confirmed",            body: "10,000 USDT has been credited to your wallet.",                       read: true,  createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    ],
  });
  console.log("   ✓ 6 notifications created\n");

  // 9. Reward points
  console.log("→ Creating reward points...");
  await prisma.rewardPoints.upsert({
    where: { userId: alex.id },
    update: {},
    create: { userId: alex.id, points: 8420, totalEarned: 8420, tier: "Gold Trader" },
  });
  console.log("   ✓ Reward points created (8420 pts, Gold Trader)\n");

  // 10. Staff user
  console.log("→ Creating staff user...");
  await prisma.staffUser.upsert({
    where: { email: "support@brockexchange.quest" },
    update: {},
    create: {
      email: "support@brockexchange.quest",
      name: "Brock Support",
      role: "support",
      isActive: true,
      lastLoginAt: new Date(),
    },
  });
  console.log("   ✓ Staff user created\n");

  // 11. Seed a few price ticks for BTC for analytics
  console.log("→ Seeding recent price ticks for BTC...");
  if (btcAsset) {
    const now = Date.now();
    const ticks = [];
    for (let i = 0; i < 30; i++) {
      const price = 67420.55 + Math.sin(i / 3) * 350 + (Math.random() - 0.5) * 80;
      ticks.push({
        assetId: btcAsset.id, symbol: "BTC", price, prevPrice: price - 5,
        change24h: 3.46, high24h: 68100, low24h: 66800, volume24h: 28_500_000_000,
        marketCap: 1_328_000_000_000, capturedAt: new Date(now - (30 - i) * 60_000),
      });
    }
    await prisma.priceTick.createMany({ data: ticks });
    console.log(`   ✓ 30 price ticks for BTC created\n`);
  }

  console.log("─────────────────────────────────────────────");
  console.log("🎉 Seed complete. Summary:");
  console.log(`   Assets:        ${await prisma.asset.count()}`);
  console.log(`   Users:         ${await prisma.user.count()}`);
  console.log(`   KYC:           ${await prisma.kycVerification.count()}`);
  console.log(`   Wallets:       ${await prisma.wallet.count()}`);
  console.log(`   Orders:        ${await prisma.order.count()}`);
  console.log(`   Binary trades: ${await prisma.binaryTrade.count()}`);
  console.log(`   Transactions:  ${await prisma.transaction.count()}`);
  console.log(`   Notifications: ${await prisma.notification.count()}`);
  console.log(`   Reward points: ${await prisma.rewardPoints.count()}`);
  console.log(`   Staff users:   ${await prisma.staffUser.count()}`);
  console.log(`   Price ticks:   ${await prisma.priceTick.count()}`);
  console.log("─────────────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
