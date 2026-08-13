// Brock Exchange — static asset catalog & seed portfolio
// All values are mock data for demonstration purposes.

export interface Asset {
  symbol: string; // BTC, ETH, ...
  name: string;   // Bitcoin, Ethereum, ...
  network: string; // Bitcoin, Ethereum (ERC-20), ...
  color: string;   // brand color hex
  icon: string;    // single glyph / ticker
  basePrice: number; // seed price used by the engine
  decimals: number;
  supply: string;
  type: "currency" | "smart-contract" | "stablecoin" | "meme" | "defi";
  featured?: boolean;
}

export const assets: Asset[] = [
  { symbol: "BTC", name: "Bitcoin", network: "Bitcoin", color: "#f7931a", icon: "₿", basePrice: 67420.55, decimals: 2, supply: "19.7M", type: "currency", featured: true },
  { symbol: "ETH", name: "Ethereum", network: "Ethereum (ERC-20)", color: "#627eea", icon: "Ξ", basePrice: 3284.12, decimals: 2, supply: "120.3M", type: "smart-contract", featured: true },
  { symbol: "SOL", name: "Solana", network: "Solana", color: "#9945ff", icon: "◎", basePrice: 178.94, decimals: 2, supply: "458M", type: "smart-contract", featured: true },
  { symbol: "AVAX", name: "Avalanche", network: "Avalanche C-Chain", color: "#e84142", icon: "▲", basePrice: 38.21, decimals: 2, supply: "410M", type: "smart-contract", featured: true },
  { symbol: "BNB", name: "BNB", network: "BSC", color: "#f3ba2f", icon: "⬡", basePrice: 612.45, decimals: 2, supply: "153M", type: "currency" },
  { symbol: "XRP", name: "Ripple", network: "XRP Ledger", color: "#23292f", icon: "✕", basePrice: 0.5234, decimals: 4, supply: "55.9B", type: "currency" },
  { symbol: "ADA", name: "Cardano", network: "Cardano", color: "#0033ad", icon: "₳", basePrice: 0.4521, decimals: 4, supply: "35.4B", type: "smart-contract" },
  { symbol: "DOGE", name: "Dogecoin", network: "Dogecoin", color: "#c2a633", icon: "Ð", basePrice: 0.1245, decimals: 5, supply: "144B", type: "meme", featured: true },
  { symbol: "LINK", name: "Chainlink", network: "Ethereum (ERC-20)", color: "#2a5ada", icon: "⬢", basePrice: 14.78, decimals: 3, supply: "626M", type: "defi" },
  { symbol: "MATIC", name: "Polygon", network: "Polygon", color: "#8247e5", icon: "⬟", basePrice: 0.6892, decimals: 4, supply: "9.9B", type: "smart-contract" },
  { symbol: "DOT", name: "Polkadot", network: "Polkadot", color: "#e6007a", icon: "●", basePrice: 6.42, decimals: 3, supply: "1.4B", type: "smart-contract" },
  { symbol: "LTC", name: "Litecoin", network: "Litecoin", color: "#345d9d", icon: "Ł", basePrice: 84.31, decimals: 2, supply: "74.5M", type: "currency" },
  { symbol: "UNI", name: "Uniswap", network: "Ethereum (ERC-20)", color: "#ff007a", icon: "🦄", basePrice: 9.84, decimals: 3, supply: "600M", type: "defi" },
  { symbol: "ATOM", name: "Cosmos", network: "Cosmos", color: "#2e3148", icon: "⚛", basePrice: 8.15, decimals: 3, supply: "391M", type: "smart-contract" },
  { symbol: "USDT", name: "Tether", network: "Multi-chain", color: "#26a17b", icon: "₮", basePrice: 1.0001, decimals: 4, supply: "110B", type: "stablecoin" },
  { symbol: "USDC", name: "USD Coin", network: "Ethereum (ERC-20)", color: "#2775ca", icon: "$", basePrice: 0.9998, decimals: 4, supply: "34B", type: "stablecoin" },
];

// Trading pairs against USDT
export interface Pair {
  id: string;       // BTC-USDT
  base: string;     // BTC
  quote: string;    // USDT
}

export const pairs: Pair[] = assets
  .filter((a) => a.type !== "stablecoin")
  .map((a) => ({ id: `${a.symbol}-USDT`, base: a.symbol, quote: "USDT" }));

// User portfolio (mock)
export interface Holding {
  symbol: string;
  amount: number;
  avgCost: number; // average buy price in USDT
}

export const portfolio: Holding[] = [
  { symbol: "USDT", amount: 24850.32, avgCost: 1 },
  { symbol: "BTC", amount: 0.2845, avgCost: 61200.4 },
  { symbol: "ETH", amount: 4.123, avgCost: 2945.2 },
  { symbol: "SOL", amount: 84.5, avgCost: 142.8 },
  { symbol: "AVAX", amount: 320.0, avgCost: 35.1 },
  { symbol: "DOGE", amount: 18450.0, avgCost: 0.0982 },
  { symbol: "LINK", amount: 540.0, avgCost: 12.6 },
];

// Recent transaction history (mock)
export interface Transaction {
  id: string;
  type: "deposit" | "withdraw" | "trade-buy" | "trade-sell" | "binary-win" | "binary-loss" | "kyc";
  asset: string;
  amount: number;
  usd: number;
  status: "completed" | "pending" | "failed";
  date: string;
  txId?: string;
}

export const transactions: Transaction[] = [
  { id: "TX-9821", type: "deposit", asset: "USDT", amount: 5000, usd: 5000, status: "completed", date: "2026-08-12 14:22", txId: "0x9f4a2b…8c1d" },
  { id: "TX-9818", type: "trade-buy", asset: "BTC", amount: 0.05, usd: 3371.02, status: "completed", date: "2026-08-12 13:48", txId: "0x7e2b9c…4af2" },
  { id: "TX-9814", type: "binary-win", asset: "ETH-USDT", amount: 1, usd: 1850, status: "completed", date: "2026-08-12 11:15" },
  { id: "TX-9810", type: "trade-sell", asset: "SOL", amount: 20, usd: 3580, status: "completed", date: "2026-08-11 22:04", txId: "0x3a8c1d…b9e7" },
  { id: "TX-9805", type: "withdraw", asset: "USDT", amount: 1200, usd: 1200, status: "pending", date: "2026-08-11 18:32", txId: "0x5d6e2f…a1c4" },
  { id: "TX-9801", type: "binary-loss", asset: "AVAX-USDT", amount: 1, usd: 500, status: "completed", date: "2026-08-11 14:20" },
  { id: "TX-9798", type: "trade-buy", asset: "DOGE", amount: 5000, usd: 615.5, status: "completed", date: "2026-08-10 19:55", txId: "0x2f7e8a…c3d6" },
  { id: "TX-9792", type: "kyc", asset: "—", amount: 0, usd: 0, status: "completed", date: "2026-08-09 10:12" },
  { id: "TX-9788", type: "deposit", asset: "USDT", amount: 10000, usd: 10000, status: "completed", date: "2026-08-08 09:45", txId: "0x8b3c1e…f27a" },
  { id: "TX-9781", type: "trade-buy", asset: "ETH", amount: 1.2, usd: 3924.6, status: "completed", date: "2026-08-07 16:30", txId: "0x1d4e5f…9ab2" },
];

// Recent binary option trades
export interface BinaryTrade {
  id: string;
  pair: string;
  direction: "up" | "down";
  stake: number;
  payout: number;
  duration: number; // seconds
  entryPrice: number;
  exitPrice?: number;
  result?: "win" | "lose" | "pending";
  status: "settled" | "active";
  time: string;
}

export const binaryHistory: BinaryTrade[] = [
  { id: "BO-421", pair: "ETH-USDT", direction: "up", stake: 500, payout: 925, duration: 60, entryPrice: 3278.4, exitPrice: 3289.1, result: "win", status: "settled", time: "2026-08-12 11:14" },
  { id: "BO-420", pair: "AVAX-USDT", direction: "down", stake: 500, payout: 0, duration: 60, entryPrice: 38.42, exitPrice: 38.51, result: "lose", status: "settled", time: "2026-08-11 14:19" },
  { id: "BO-419", pair: "BTC-USDT", direction: "up", stake: 1000, payout: 1850, duration: 120, entryPrice: 67120.5, exitPrice: 67342.1, result: "win", status: "settled", time: "2026-08-10 22:05" },
  { id: "BO-418", pair: "SOL-USDT", direction: "down", stake: 300, payout: 555, duration: 30, entryPrice: 180.42, exitPrice: 179.18, result: "win", status: "settled", time: "2026-08-10 18:48" },
  { id: "BO-417", pair: "DOGE-USDT", direction: "up", stake: 250, payout: 0, duration: 60, entryPrice: 0.1238, exitPrice: 0.1232, result: "lose", status: "settled", time: "2026-08-09 21:12" },
];

// Active market listings for the markets table
export const marketsTabFilters = ["All", "Featured", "Gainers", "Losers", "DeFi", "Stablecoins", "Meme"] as const;
export type MarketsFilter = (typeof marketsTabFilters)[number];

// KYC verification status
export const kycStatus = {
  level: "Verified",
  tier: "Tier 2",
  email: true,
  phone: true,
  identity: true,
  address: true,
  dailyLimit: 100000,
  monthlyLimit: 500000,
  submittedDate: "2026-08-09",
  documentType: "Government ID + Proof of Address",
};

// Support chat seed
export interface SupportMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  time: string;
}

export const supportSeed: SupportMessage[] = [
  { id: "m1", sender: "agent", text: "Hi! Welcome to Brock Exchange live support. How can I help you today?", time: "14:02" },
  { id: "m2", sender: "user", text: "Hi, my withdrawal is still pending. TX-9805.", time: "14:03" },
  { id: "m3", sender: "agent", text: "Let me check that for you — your withdrawal of 1,200 USDT is currently in our security queue. It should complete within the next 30 minutes.", time: "14:04" },
  { id: "m4", sender: "user", text: "Great, thank you!", time: "14:04" },
  { id: "m5", sender: "agent", text: "You're welcome! Is there anything else I can help with?", time: "14:05" },
];

// Staff profile
export const userProfile = {
  name: "Alex Morgan",
  email: "alex.morgan@brockexchange.quest",
  country: "United Kingdom",
  joined: "2026-07-15",
  twoFactor: true,
  tier: "Gold Trader",
  avatarColor: "#f7b500",
  invitationCode: "BROCK-7K3M-XQ9P",
};

// Notifications
export interface NotificationItem {
  id: string;
  type: "deposit" | "withdraw" | "trade" | "binary" | "kyc" | "system" | "price";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export const notifications: NotificationItem[] = [
  { id: "n1", type: "price", title: "BTC alert triggered", body: "Bitcoin crossed $67,500 — your target price was hit.", time: "2m ago", read: false },
  { id: "n2", type: "binary", title: "Binary option settled", body: "ETH-USDT UP expired — you won 925 USDT.", time: "1h ago", read: false },
  { id: "n3", type: "withdraw", title: "Withdrawal pending", body: "1,200 USDT withdrawal is being processed.", time: "3h ago", read: false },
  { id: "n4", type: "kyc", title: "KYC approved", body: "Your Tier 2 verification is complete. Daily limit raised to 100k USDT.", time: "1d ago", read: true },
  { id: "n5", type: "system", title: "New listing: POL", body: "Polygon (POL) is now listed for spot trading.", time: "2d ago", read: true },
  { id: "n6", type: "deposit", title: "Deposit confirmed", body: "10,000 USDT has been credited to your wallet.", time: "5d ago", read: true },
];

// Platform stats (for hero / dashboard)
export const platformStats = {
  volume24h: 1_842_500_000,
  users: 384_000,
  pairs: 86,
  uptime: 99.99,
};

// CoinJar-inspired palette reference (acknowledged in the original site)
export const coinJarPalette = {
  coral: "#ff5252",
  mint: "#16c784",
  charcoal: "#1a1a1a",
  bg: "#0e0e10",
};
