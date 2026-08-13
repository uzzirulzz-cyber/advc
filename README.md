# NEXTRADE

A next-generation cryptocurrency trading platform — premium dark-themed crypto exchange UI built with Next.js 16, TypeScript, Tailwind CSS 4, shadcn/ui, and Framer Motion.

> Originally rebuilt from [brockexchange.quest](https://www.brockexchange.quest/) with maximum-advanced UI/UX. Now branded as **NEXTRADE**.

## Features

### 8 Fully Functional Views

1. **Dashboard** — Hero with gradient mesh, live portfolio card, KPI tiles, Top Movers grid with sparklines, Featured markets, Recent Activity feed.
2. **Markets** — Live sortable/filterable table (All / Featured / Gainers / Losers / DeFi / Stablecoins / Meme), search, favorites, 16 assets with real-time sparklines.
3. **Trade (Trading Terminal)** — Live custom candlestick chart with hover tooltips, live order book with depth bars and spread, order entry form (limit/market, buy/sell, percentage slider), balances and market info panels.
4. **Portfolio** — Total value banner with P&L, allocation donut chart, holdings table with cost basis, full transaction history.
5. **Wallet** — Four tabs: Balances / Deposit (crypto QR + card + bank wire flows) / Withdraw (with security checklist) / KYC (Tier 2 verification status).
6. **Binary Options** — Live direction prediction (UP/DOWN) with countdown timer, 4 durations, stake presets, payout tiers, win/lose banner, trade history.
7. **Rewards** — Tier progress (Gold → Platinum), earn-tasks list, redeemable rewards, referral code with copy button.
8. **Settings** — Profile, security toggles (2FA, biometric, anti-phishing, hide balance), notification preferences, regional preferences, danger zone.

### Real-Time Price Engine

Custom `PriceEngine` singleton ticks 16 assets every 1.5 seconds with random-walk volatility calibrated per asset type, regenerates order books, appends candles, and broadcasts via React hooks (`useAllQuotes`, `useQuote`, `useOrderBook`, `useCandles`). Single source of truth used across all views.

### UI Polish

- Glassmorphic panels with gradient borders
- Scrolling ticker with 10 live assets
- Bull/bear semantic colors (#16c784 / #ea3943)
- Tabular numerics across all numeric displays
- Glow effects on focal elements
- Sticky footer with security badges (SSL, Cold Storage, SOC 2, ISO 27001)
- Slide-over Support chat with typing indicator and canned responses
- Slide-over Notifications panel with filters
- Floating support FAB with online indicator
- Full mobile responsiveness (tested at 390×844)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Components | shadcn/ui (New York) + Lucide icons |
| Animation | Framer Motion |
| Charts | Recharts (donut) + custom SVG (candlestick, sparklines) |
| State | React Context (current pair) + custom price engine |
| Icons | lucide-react |

## Project Structure

```
src/
├── app/
│   ├── globals.css         # Theme tokens, glassmorphism, animations
│   ├── layout.tsx          # Root layout with dark theme
│   └── page.tsx            # App shell — wires all views + panels
└── components/
    ├── exchange/
    │   ├── data.ts                  # Asset catalog, portfolio, transactions, KYC, notifications
    │   ├── price-engine.tsx         # Real-time price simulation engine + React hooks
    │   ├── sparkline.tsx            # Reusable SVG sparkline
    │   ├── topbar.tsx               # Sticky topbar with search, ticker, profile menu
    │   ├── sidebar.tsx              # Navigation sidebar with balance summary + promo
    │   ├── footer.tsx               # Footer with links and security badges
    │   ├── support-chat.tsx         # Slide-over support chat widget
    │   ├── notifications-panel.tsx  # Slide-over notifications panel
    │   └── views/
    │       ├── dashboard.tsx
    │       ├── markets.tsx
    │       ├── trade.tsx            # Trading terminal (chart + order book + form)
    │       ├── portfolio.tsx
    │       ├── wallet.tsx
    │       ├── binary.tsx           # Binary options with live countdown
    │       ├── rewards.tsx
    │       └── settings.tsx
    └── ui/                   # shadcn/ui primitives
```

## Getting Started

```bash
# Install dependencies
bun install

# Configure environment
cp .env.example .env  # then edit DATABASE_URL with your Neon/Postgres connection string

# Push schema to database
bun run db:push

# (Optional) Seed demo data
bun run db:seed

# Start dev server (port 3000)
bun run dev

# Lint
bun run lint
```

## Database

NEXTRADE runs on **PostgreSQL** (tested with [Neon](https://neon.tech) serverless Postgres) via Prisma ORM.

### Schema Overview

15 tables modeling a complete crypto exchange:

| Domain | Tables | Purpose |
|--------|--------|---------|
| Auth | `User`, `Session` | Users, sessions, referrals, tiers |
| Compliance | `KycVerification` | KYC tiers with daily/monthly limits |
| Markets | `Asset`, `PriceTick` | Asset catalog + historical price ticks |
| Wallet | `Wallet` | Per-user per-asset balances (total / available / locked) |
| Trading | `Order` | Spot orders (limit/market, buy/sell, with fill tracking) |
| Binary | `BinaryTrade` | Binary options with countdown settlement |
| Ledger | `Transaction` | Deposits, withdrawals, trades, fees — full audit trail |
| Engagement | `Notification`, `RewardPoints`, `RewardRedemption` | User notifications + rewards program |
| Support | `StaffUser`, `SupportThread`, `SupportMessage` | Staff portal + live chat |

### Database Scripts

```bash
bun run db:push     # Apply schema changes to Neon
bun run db:generate # Regenerate Prisma client
bun run db:seed     # Seed demo user (Alex Morgan) + assets + orders + history
bun run db:check    # Verify connection + list tables
bun run db:reset    # Drop and recreate (migrate-based)
bun run db:migrate  # Create a new migration
```

### Seed Data

Running `bun run db:seed` populates the database with:
- 16 crypto assets (BTC, ETH, SOL, AVAX, BNB, XRP, ADA, DOGE, LINK, MATIC, DOT, LTC, UNI, ATOM, USDT, USDC)
- 1 demo user (Alex Morgan, Gold Trader, KYC Tier 2 verified)
- 7 wallets mirroring the UI portfolio ($52,847 total balance)
- 3 sample orders (1 open, 1 partial, 1 filled)
- 5 binary options trades (history)
- 10 transactions (deposits, withdrawals, trades, binary results)
- 6 notifications
- 8,420 reward points
- 1 staff user
- 30 BTC price ticks

## Mock Data Notice

The live UI uses a client-side price engine that simulates real-time ticks for demonstration. The seeded Postgres data is the persistent backend representation of the same portfolio/assets/history — ready to be wired into server-rendered views or API routes.

## Admin Scripts

Two utility scripts under `scripts/` help audit and clean up Vercel projects. Both read the API token from an environment variable — **never commit a real token**.

```bash
# List all Vercel projects and categorize them by whether they have a custom domain
VERCEL_TOKEN=vcp_xxx python3 scripts/vercel_check_domains.py

# Bulk-delete every Vercel project that has no custom/private domain
# (reads the deletion list produced by the check script)
VERCEL_TOKEN=vcp_xxx python3 scripts/vercel_delete.py
```

The check script writes its deletion list to `/tmp/vercel_to_delete.json`; the delete script reads from that path. Run them in that order.

## Disclaimer

Cryptocurrency trading carries significant risk. Binary options in particular can result in total loss of stake. This project is a demonstration UI — trade responsibly with real platforms.
