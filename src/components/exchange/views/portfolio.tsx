"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { useAllQuotes, formatPrice } from "../price-engine";
import { portfolio, assets, transactions } from "../data";
import { Sparkline } from "../sparkline";
import type { ViewKey } from "../sidebar";

interface PortfolioViewProps {
  setView: (v: ViewKey) => void;
}

export function PortfolioView({ setView }: PortfolioViewProps) {
  const quotes = useAllQuotes();

  const holdings = useMemo(() => {
    return portfolio
      .map((h) => {
        const q = quotes.get(h.symbol);
        const a = assets.find((x) => x.symbol === h.symbol);
        if (!q || !a) return null;
        const value = h.amount * q.price;
        const cost = h.amount * h.avgCost;
        const pnl = value - cost;
        const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
        return { ...h, asset: a, quote: q, value, cost, pnl, pnlPct };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.value - a.value);
  }, [quotes]);

  const totalValue = holdings.reduce((s, h) => s + h.value, 0);
  const totalCost = holdings.reduce((s, h) => s + h.cost, 0);
  const totalPnl = totalValue - totalCost;
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  const pieData = holdings.map((h) => ({
    name: h.asset.symbol,
    value: h.value,
    color: h.asset.color,
  }));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Portfolio</h1>
        <p className="text-xs text-muted-foreground mt-1">Track your holdings, allocations, and performance</p>
      </div>

      {/* Total value banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="x-panel-elevated rounded-2xl p-5 md:p-6 relative overflow-hidden"
      >
        <div className="absolute -top-20 -right-20 size-60 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative grid md:grid-cols-4 gap-6">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Value</div>
            <div className="text-3xl font-bold tabular mt-1">${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className={`text-sm tabular mt-1 flex items-center gap-1 ${totalPnl >= 0 ? "x-bull" : "x-bear"}`}>
              {totalPnl >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {totalPnl >= 0 ? "+" : ""}{totalPnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({totalPnlPct.toFixed(2)}%)
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Cost Basis</div>
            <div className="text-xl font-bold tabular mt-1">${totalCost.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total P&L</div>
            <div className={`text-xl font-bold tabular mt-1 ${totalPnl >= 0 ? "x-bull" : "x-bear"}`}>
              {totalPnl >= 0 ? "+" : ""}{totalPnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Holdings</div>
            <div className="text-xl font-bold tabular mt-1">{holdings.length} assets</div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Allocation donut */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <PieChart className="size-4 text-amber-400" /> Allocation
          </h2>
          <div className="relative h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, "Value"]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</div>
              <div className="text-lg font-bold tabular">${(totalValue / 1000).toFixed(1)}K</div>
            </div>
          </div>
          <div className="mt-3 space-y-1">
            {holdings.map((h) => (
              <div key={h.symbol} className="flex items-center gap-2 text-xs">
                <div className="size-2.5 rounded-full" style={{ background: h.asset.color }} />
                <span className="font-medium">{h.symbol}</span>
                <span className="text-muted-foreground ml-auto tabular">{((h.value / totalValue) * 100).toFixed(1)}%</span>
                <span className="text-muted-foreground tabular w-20 text-right">${h.value.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Holdings table */}
        <div className="lg:col-span-2 x-panel rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Wallet className="size-4 text-amber-400" /> Holdings
            </h2>
            <button
              onClick={() => setView("trade")}
              className="text-xs text-amber-400 hover:text-amber-300"
            >
              Trade →
            </button>
          </div>
          <div className="overflow-x-auto x-scroll">
            <table className="w-full">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/40">
                  <th className="text-left py-2">Asset</th>
                  <th className="text-right py-2">Amount</th>
                  <th className="text-right py-2 hidden sm:table-cell">Avg Cost</th>
                  <th className="text-right py-2">Price</th>
                  <th className="text-right py-2 hidden md:table-cell">Value</th>
                  <th className="text-right py-2">P&L</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const pnlUp = h.pnl >= 0;
                  return (
                    <tr key={h.symbol} className="border-b border-border/30 last:border-0 hover:bg-accent/30 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs" style={{ background: h.asset.color }}>
                            {h.asset.icon}
                          </div>
                          <div>
                            <div className="text-sm font-medium">{h.symbol}</div>
                            <div className="text-[10px] text-muted-foreground">{h.asset.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-right text-sm tabular">{h.amount.toLocaleString()} {h.symbol}</td>
                      <td className="py-3 text-right text-sm tabular text-muted-foreground hidden sm:table-cell">${formatPrice(h.avgCost, h.symbol)}</td>
                      <td className="py-3 text-right text-sm tabular">${formatPrice(h.quote.price, h.symbol)}</td>
                      <td className="py-3 text-right text-sm tabular hidden md:table-cell">${h.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>
                      <td className="py-3 text-right">
                        <div className={`text-sm tabular font-medium ${pnlUp ? "x-bull" : "x-bear"}`}>
                          {pnlUp ? "+" : ""}{h.pnl.toFixed(2)}
                        </div>
                        <div className={`text-[10px] tabular ${pnlUp ? "x-bull" : "x-bear"}`}>
                          {pnlUp ? "+" : ""}{h.pnlPct.toFixed(2)}%
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div className="x-panel rounded-2xl p-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Activity className="size-4 text-amber-400" /> Transaction History
        </h2>
        <div className="overflow-x-auto x-scroll">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/40">
                <th className="text-left py-2">Type</th>
                <th className="text-left py-2">Asset</th>
                <th className="text-right py-2">Amount</th>
                <th className="text-right py-2">USD</th>
                <th className="text-left py-2 hidden sm:table-cell">Date</th>
                <th className="text-left py-2 hidden md:table-cell">TX ID</th>
                <th className="text-right py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-border/30 last:border-0 hover:bg-accent/30 transition-colors text-sm">
                  <td className="py-2.5 capitalize">{tx.type.replace(/-/g, " ")}</td>
                  <td className="py-2.5 font-medium">{tx.asset}</td>
                  <td className="py-2.5 text-right tabular">{tx.amount > 0 ? tx.amount.toLocaleString() : "—"}</td>
                  <td className="py-2.5 text-right tabular">{tx.usd > 0 ? `$${tx.usd.toLocaleString()}` : "—"}</td>
                  <td className="py-2.5 text-muted-foreground text-xs hidden sm:table-cell">{tx.date}</td>
                  <td className="py-2.5 text-muted-foreground text-xs font-mono hidden md:table-cell">{tx.txId ?? "—"}</td>
                  <td className="py-2.5 text-right">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${
                      tx.status === "completed" ? "text-green-400 bg-green-500/10" :
                      tx.status === "pending" ? "text-amber-400 bg-amber-500/10" :
                      "text-red-400 bg-red-500/10"
                    }`}>{tx.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
