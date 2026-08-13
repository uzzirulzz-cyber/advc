"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Activity,
  Users,
  Zap,
  Shield,
  Gift,
  ChevronRight,
  Sparkles,
  BarChart3,
  Clock,
} from "lucide-react";
import { useAllQuotes, formatPrice, usePair } from "../price-engine";
import { assets, platformStats, portfolio, transactions } from "../data";
import { Sparkline } from "../sparkline";
import type { ViewKey } from "../sidebar";

interface DashboardProps {
  setView: (v: ViewKey) => void;
}

export function Dashboard({ setView }: DashboardProps) {
  const quotes = useAllQuotes();
  const { setPairSymbol } = usePair();

  const topMovers = assets
    .filter((a) => a.type !== "stablecoin")
    .map((a) => ({ asset: a, quote: quotes.get(a.symbol) }))
    .filter((x) => x.quote)
    .sort((a, b) => Math.abs(b.quote!.change24h) - Math.abs(a.quote!.change24h))
    .slice(0, 6);

  const featured = assets.filter((a) => a.featured).map((a) => ({ asset: a, quote: quotes.get(a.symbol) })).filter((x) => x.quote);

  const totalBalance = 52847.32;
  const todayPnl = 1284.21;
  const todayPnlPct = 2.49;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl x-hero-mesh border border-border/60">
        <div className="absolute inset-0 x-grid-bg opacity-50" />
        <div className="absolute -top-24 -right-24 size-72 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative p-6 md:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium mb-4">
              <Sparkles className="size-3" />
              <span>Institutional-grade crypto trading, reimagined</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.1]">
              Trade Crypto <span className="text-amber-400">Smarter</span>
              <br />
              with Brock Exchange
            </h1>

            <p className="mt-4 text-sm md:text-base text-muted-foreground max-w-md leading-relaxed">
              Trade BTC, ETH, SOL, AVAX and 80+ assets with real-time charts,
              instant settlement, and 24/7 live support — all from one powerful terminal.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setView("trade")}
                className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-colors flex items-center gap-2 x-glow-gold"
              >
                <Zap className="size-4" />
                Start Trading Now
              </button>
              <button
                onClick={() => setView("markets")}
                className="px-5 py-2.5 rounded-lg bg-card/60 border border-border/60 hover:border-amber-500/30 hover:bg-card text-sm font-medium transition-colors flex items-center gap-2"
              >
                Browse Markets
                <ChevronRight className="size-4" />
              </button>
            </div>

            {/* Platform stats */}
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              <Stat icon={Activity} value={`$${(platformStats.volume24h / 1e9).toFixed(2)}B`} label="24h Volume" />
              <Stat icon={Users} value={`${(platformStats.users / 1000).toFixed(0)}K`} label="Active Traders" />
              <Stat icon={Shield} value={`${platformStats.uptime}%`} label="Uptime" />
            </div>
          </motion.div>

          {/* Hero card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-transparent to-cyan-500/10 rounded-2xl blur-xl" />
              <div className="relative x-panel-elevated rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Your Portfolio</div>
                    <div className="text-2xl font-bold tabular mt-0.5">${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 x-bull text-sm font-semibold tabular">
                      <ArrowUpRight className="size-3.5" />
                      +${todayPnl.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">+{todayPnlPct}% today</div>
                  </div>
                </div>

                {/* Portfolio sparkline */}
                <div className="mb-4 h-24">
                  <Sparkline
                    data={Array.from({ length: 40 }, (_, i) => 50000 + Math.sin(i / 3) * 1500 + i * 75 + ((i * 37) % 200) - 100)}
                    width={300}
                    height={96}
                    color="#16c784"
                    strokeWidth={2}
                  />
                </div>

                {/* Top holdings */}
                <div className="space-y-2">
                  {portfolio.slice(0, 4).map((h) => {
                    const q = quotes.get(h.symbol);
                    const a = assets.find((x) => x.symbol === h.symbol);
                    if (!q || !a) return null;
                    const value = h.amount * q.price;
                    return (
                      <div key={h.symbol} className="flex items-center gap-3 text-xs">
                        <div
                          className="size-7 rounded-full flex items-center justify-center font-bold text-white"
                          style={{ background: a.color }}
                        >
                          {a.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{a.symbol}</div>
                          <div className="text-[10px] text-muted-foreground tabular">{h.amount.toLocaleString()} {a.symbol}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium tabular">${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                          <div className={`text-[10px] tabular ${q.change24h >= 0 ? "x-bull" : "x-bear"}`}>
                            {q.change24h >= 0 ? "+" : ""}{q.change24h.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => setView("portfolio")}
                  className="mt-4 w-full h-9 rounded-lg bg-accent/40 hover:bg-accent/60 text-xs font-medium transition-colors flex items-center justify-center gap-1"
                >
                  View Full Portfolio <ChevronRight className="size-3" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KPICard
          title="Total Balance"
          value={`$${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          change={2.49}
          icon={Wallet}
          accent="amber"
          subtext="Across 7 assets"
        />
        <KPICard
          title="Today's P&L"
          value={`+$${todayPnl.toFixed(2)}`}
          change={2.49}
          icon={TrendingUp}
          accent="green"
          subtext="Realized + unrealized"
        />
        <KPICard
          title="Open Trades"
          value="3"
          change={0}
          icon={BarChart3}
          accent="cyan"
          subtext="1 in profit, 2 pending"
        />
        <KPICard
          title="Binary Win Rate"
          value="68.4%"
          change={4.2}
          icon={Activity}
          accent="gold"
          subtext="Last 30 days"
        />
      </section>

      {/* Top movers + Featured markets */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 x-panel rounded-2xl p-4 md:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">Top Movers</h2>
              <p className="text-xs text-muted-foreground">Largest 24h changes across markets</p>
            </div>
            <button
              onClick={() => setView("markets")}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              View all <ChevronRight className="size-3" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {topMovers.map(({ asset, quote }) => {
              const up = quote!.change24h >= 0;
              return (
                <button
                  key={asset.symbol}
                  onClick={() => {
                    setPairSymbol(asset.symbol);
                    setView("trade");
                  }}
                  className="group flex items-center gap-3 p-3 rounded-xl bg-card/40 hover:bg-card/80 border border-border/40 hover:border-amber-500/30 transition-all x-hover-glow text-left"
                >
                  <div
                    className="size-10 rounded-full flex items-center justify-center font-bold text-white shrink-0"
                    style={{ background: asset.color }}
                  >
                    {asset.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm">{asset.symbol}</span>
                      <span className="text-[10px] text-muted-foreground truncate">{asset.name}</span>
                    </div>
                    <div className="text-sm tabular mt-0.5">${formatPrice(quote!.price, asset.symbol)}</div>
                  </div>
                  <Sparkline data={quote!.sparkline} width={64} height={28} />
                  <div className={`text-right shrink-0 ${up ? "x-bull" : "x-bear"}`}>
                    <div className="flex items-center gap-0.5 text-sm font-semibold tabular">
                      {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                      {Math.abs(quote!.change24h).toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured */}
        <div className="x-panel rounded-2xl p-4 md:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">Featured</h2>
              <p className="text-xs text-muted-foreground">Trending now</p>
            </div>
            <Sparkles className="size-4 text-amber-400" />
          </div>
          <div className="space-y-2">
            {featured.map(({ asset, quote }) => {
              const up = quote!.change24h >= 0;
              return (
                <button
                  key={asset.symbol}
                  onClick={() => {
                    setPairSymbol(asset.symbol);
                    setView("trade");
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-accent/40 transition-colors text-left"
                >
                  <div
                    className="size-8 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0"
                    style={{ background: asset.color }}
                  >
                    {asset.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{asset.symbol}<span className="text-muted-foreground text-xs">/USDT</span></div>
                    <div className="text-[10px] text-muted-foreground">{asset.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm tabular font-medium">${formatPrice(quote!.price, asset.symbol)}</div>
                    <div className={`text-[10px] tabular ${up ? "x-bull" : "x-bear"}`}>
                      {up ? "+" : ""}{quote!.change24h.toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20">
            <div className="flex items-center gap-2 text-amber-400 mb-1">
              <Gift className="size-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Limited Time</span>
            </div>
            <div className="text-xs">Get <span className="text-amber-400 font-semibold">$20 in BTC</span> on your first $100 deposit.</div>
            <button className="mt-2 text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1">
              Claim reward <ChevronRight className="size-3" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent activity */}
      <section className="x-panel rounded-2xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold">Recent Activity</h2>
            <p className="text-xs text-muted-foreground">Your latest transactions</p>
          </div>
          <button
            onClick={() => setView("wallet")}
            className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            View all <ChevronRight className="size-3" />
          </button>
        </div>
        <div className="space-y-1">
          {transactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="flex items-center gap-3 py-2.5 border-b border-border/40 last:border-0">
              <div className={`size-9 rounded-lg flex items-center justify-center ${
                tx.type.includes("win") ? "bg-green-500/15 text-green-400" :
                tx.type.includes("loss") ? "bg-red-500/15 text-red-400" :
                tx.type === "deposit" ? "bg-amber-500/15 text-amber-400" :
                tx.type === "withdraw" ? "bg-blue-500/15 text-blue-400" :
                "bg-accent text-muted-foreground"
              }`}>
                {tx.type.includes("win") ? <TrendingUp className="size-4" /> :
                 tx.type.includes("loss") ? <TrendingDown className="size-4" /> :
                 tx.type === "deposit" ? <ArrowDownRight className="size-4" /> :
                 tx.type === "withdraw" ? <ArrowUpRight className="size-4" /> :
                 <Activity className="size-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium capitalize">{tx.type.replace(/-/g, " ")}</div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <Clock className="size-3" />
                  {tx.date}
                  {tx.txId && <span className="font-mono">· {tx.txId}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular">
                  {tx.type === "withdraw" || tx.type.includes("loss") ? "-" : "+"}
                  {tx.usd > 0 ? `$${tx.usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
                </div>
                <StatusPill status={tx.status} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Activity; value: string; label: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
        <Icon className="size-3" />
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-lg md:text-xl font-bold tabular">{value}</div>
    </div>
  );
}

function KPICard({
  title,
  value,
  change,
  icon: Icon,
  accent,
  subtext,
}: {
  title: string;
  value: string;
  change: number;
  icon: typeof Wallet;
  accent: "amber" | "green" | "cyan" | "gold";
  subtext: string;
}) {
  const accentMap = {
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    green: "text-green-400 bg-green-500/10 border-green-500/20",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    gold: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="x-panel rounded-xl p-4 x-hover-glow"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`size-8 rounded-lg flex items-center justify-center border ${accentMap[accent]}`}>
          <Icon className="size-4" />
        </div>
        {change !== 0 && (
          <div className={`text-xs font-semibold tabular flex items-center gap-0.5 ${change > 0 ? "x-bull" : "x-bear"}`}>
            {change > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="text-xl md:text-2xl font-bold tabular">{value}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{title}</div>
      <div className="text-[10px] text-muted-foreground mt-0.5">{subtext}</div>
    </motion.div>
  );
}

function StatusPill({ status }: { status: "completed" | "pending" | "failed" }) {
  const map = {
    completed: "text-green-400 bg-green-500/10",
    pending: "text-amber-400 bg-amber-500/10",
    failed: "text-red-400 bg-red-500/10",
  };
  return (
    <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${map[status]}`}>
      {status}
    </span>
  );
}
