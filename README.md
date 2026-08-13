# Brock Exchange

A next-generation cryptocurrency trading platform — premium dark-themed crypto exchange UI built with Next.js 16, TypeScript, Tailwind CSS 4, shadcn/ui, and Framer Motion.

> Rebuilt from [brockexchange.quest](https://www.brockexchange.quest/) with maximum-advanced UI/UX.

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

# Start dev server (port 3000)
bun run dev

# Lint
bun run lint
```

## Mock Data

All prices, balances, transactions, and trades are mock data generated client-side by the price engine. No real cryptocurrency is traded. The platform is a UI/UX demonstration.

## Disclaimer

Cryptocurrency trading carries significant risk. Binary options in particular can result in total loss of stake. This project is a demonstration UI — trade responsibly with real platforms.
