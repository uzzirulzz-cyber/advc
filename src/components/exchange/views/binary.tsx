"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Binary,
  TrendingUp,
  TrendingDown,
  Clock,
  Trophy,
  Activity,
  Zap,
  ChevronDown,
} from "lucide-react";
import { usePair, useQuote, formatPrice, getAsset } from "../price-engine";
import { assets, binaryHistory, type BinaryTrade } from "../data";

const DURATIONS = [
  { sec: 30, label: "30s", multiplier: 1.65 },
  { sec: 60, label: "1m", multiplier: 1.85 },
  { sec: 120, label: "2m", multiplier: 2.05 },
  { sec: 300, label: "5m", multiplier: 2.35 },
];

const PAYOUT_TIERS = [
  { stake: 50, payout: 92.5 },
  { stake: 100, payout: 185 },
  { stake: 250, payout: 462.5 },
  { stake: 500, payout: 925 },
  { stake: 1000, payout: 1850 },
  { stake: 2500, payout: 4625 },
];

export function BinaryView() {
  const { pairSymbol, setPairSymbol } = usePair();
  const quote = useQuote(pairSymbol);
  const asset = getAsset(pairSymbol);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [stake, setStake] = useState(100);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeTrade, setActiveTrade] = useState<{ entry: number; expiresAt: number; direction: "up" | "down"; stake: number; payout: number; pair: string; durationSec: number } | null>(null);
  const [history, setHistory] = useState<BinaryTrade[]>(binaryHistory);
  const [resultBanner, setResultBanner] = useState<{ result: "win" | "lose"; payout: number } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const multiplier = duration.multiplier;
  const payout = stake * multiplier;
  const profitPotential = payout - stake;

  // Countdown timer
  const [remaining, setRemaining] = useState(0);
  const quoteRef = useRef(quote);
  useEffect(() => { quoteRef.current = quote; }, [quote]);

  useEffect(() => {
    if (!activeTrade) return;
    const compute = () => Math.max(0, Math.floor((activeTrade.expiresAt - Date.now()) / 1000));
    const tick = () => {
      const r = compute();
      setRemaining(r);
      if (r <= 0) {
        const currentQuote = quoteRef.current;
        if (currentQuote && activeTrade) {
          const won = activeTrade.direction === "up"
            ? currentQuote.price >= activeTrade.entry
            : currentQuote.price <= activeTrade.entry;
          setResultBanner({ result: won ? "win" : "lose", payout: won ? activeTrade.payout : 0 });
          setHistory((prev) => [
            {
              id: `BO-${422 + prev.length}`,
              pair: `${activeTrade.pair}-USDT`,
              direction: activeTrade.direction,
              stake: activeTrade.stake,
              payout: won ? activeTrade.payout : 0,
              duration: activeTrade.durationSec,
              entryPrice: activeTrade.entry,
              exitPrice: currentQuote.price,
              result: won ? "win" : "lose",
              status: "settled",
              time: new Date().toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "short" }),
            },
            ...prev,
          ]);
          setTimeout(() => setResultBanner(null), 4000);
        }
        setActiveTrade(null);
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };
    tick();
    intervalRef.current = setInterval(tick, 100);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activeTrade]);

  const placeTrade = () => {
    if (!quote || activeTrade) return;
    setActiveTrade({
      entry: quote.price,
      expiresAt: Date.now() + duration.sec * 1000,
      direction,
      stake,
      payout,
      pair: pairSymbol,
      durationSec: duration.sec,
    });
  };

  const progressPct = activeTrade ? 100 - (remaining / duration.sec) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Result banner */}
      <AnimatePresence>
        {resultBanner && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`rounded-2xl p-4 border flex items-center gap-3 ${
              resultBanner.result === "win"
                ? "bg-green-500/15 border-green-500/40 x-glow-bull"
                : "bg-red-500/15 border-red-500/40 x-glow-bear"
            }`}
          >
            <div className={`size-12 rounded-full flex items-center justify-center ${
              resultBanner.result === "win" ? "bg-green-500/30" : "bg-red-500/30"
            }`}>
              {resultBanner.result === "win" ? <Trophy className="size-6 text-green-400" /> : <Activity className="size-6 text-red-400" />}
            </div>
            <div>
              <div className={`text-lg font-bold ${resultBanner.result === "win" ? "x-bull" : "x-bear"}`}>
                {resultBanner.result === "win" ? "YOU WON!" : "BETTER LUCK NEXT TIME"}
              </div>
              <div className="text-xs text-muted-foreground">
                {resultBanner.result === "win"
                  ? `Payout: +$${resultBanner.payout.toFixed(2)} USDT`
                  : "Stake lost. Try again with a new prediction."}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Binary Options
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-bold tracking-wider">HOT</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">Predict if price goes UP or DOWN within a timeframe — earn up to 235% payout</p>
        </div>
        {/* Pair selector */}
        <div className="relative">
          <button
            onClick={() => setPickerOpen((v) => !v)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-card/60 hover:bg-card border border-border/60 transition-colors"
          >
            {asset && (
              <div className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs" style={{ background: asset.color }}>
                {asset.icon}
              </div>
            )}
            <div className="text-left">
              <div className="text-sm font-bold">{pairSymbol}<span className="text-muted-foreground">/USDT</span></div>
              <div className="text-[10px] text-muted-foreground">{asset?.name}</div>
            </div>
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
          <AnimatePresence>
            {pickerOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPickerOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-12 z-50 w-64 x-panel-elevated rounded-xl overflow-hidden max-h-80 overflow-y-auto x-scroll"
                >
                  {assets.filter((a) => a.type !== "stablecoin").map((a) => (
                    <button
                      key={a.symbol}
                      onClick={() => { setPairSymbol(a.symbol); setPickerOpen(false); }}
                      className={`w-full flex items-center gap-2.5 p-2.5 hover:bg-accent/40 transition-colors text-left ${a.symbol === pairSymbol ? "bg-amber-500/10" : ""}`}
                    >
                      <div className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs" style={{ background: a.color }}>{a.icon}</div>
                      <div>
                        <div className="text-sm font-medium">{a.symbol}/USDT</div>
                        <div className="text-[10px] text-muted-foreground">{a.name}</div>
                      </div>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-4">
        {/* Live chart panel */}
        <div className="x-panel rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Current Price</div>
              {quote && (
                <div className={`text-3xl font-bold tabular ${quote.price > quote.prevPrice ? "x-bull" : quote.price < quote.prevPrice ? "x-bear" : ""}`}>
                  ${formatPrice(quote.price, pairSymbol)}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                <span className="size-1.5 rounded-full bg-green-500 x-live-dot" /> Live
              </div>
              {quote && (
                <div className={`text-sm tabular font-semibold ${quote.change24h >= 0 ? "x-bull" : "x-bear"}`}>
                  {quote.change24h >= 0 ? "+" : ""}{quote.change24h.toFixed(2)}%
                </div>
              )}
            </div>
          </div>

          {/* Big price visualization */}
          <div className="relative h-64 rounded-xl bg-gradient-to-br from-card/60 to-background/60 border border-border/40 overflow-hidden">
            <div className="absolute inset-0 x-grid-bg opacity-50" />
            {/* Horizontal entry line if active */}
            {activeTrade && (
              <>
                <div
                  className="absolute left-0 right-0 border-t-2 border-dashed"
                  style={{
                    borderColor: activeTrade.direction === "up" ? "#16c784" : "#ea3943",
                    top: "50%",
                  }}
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-[10px] font-mono bg-card/80 border border-border/60">
                  Entry: ${formatPrice(activeTrade.entry, pairSymbol)}
                </div>
              </>
            )}
            {/* Big direction arrow */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                key={`${pairSymbol}-${quote?.price}`}
                initial={{ opacity: 0.6, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`text-7xl font-black ${quote && quote.price > quote.prevPrice ? "x-bull" : "x-bear"}`}
              >
                {quote && quote.price >= quote.prevPrice ? "▲" : "▼"}
              </motion.div>
            </div>
            {/* Countdown overlay */}
            {activeTrade && (
              <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-amber-500/30">
                <div className="text-[10px] text-amber-400 uppercase tracking-wider">Settles in</div>
                <div className="text-xl font-bold tabular text-amber-400">{remaining}s</div>
              </div>
            )}
            {/* Progress bar */}
            {activeTrade && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-100"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}
          </div>

          {/* Direction toggle */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={() => setDirection("up")}
              disabled={!!activeTrade}
              className={`relative h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 disabled:opacity-50 ${
                direction === "up"
                  ? "bg-green-500/20 border-green-500/60 x-glow-bull"
                  : "bg-card/40 border-border/60 hover:border-green-500/40"
              }`}
            >
              <TrendingUp className={`size-7 ${direction === "up" ? "x-bull" : "text-muted-foreground"}`} />
              <div className={`text-sm font-bold ${direction === "up" ? "x-bull" : "text-muted-foreground"}`}>UP / CALL</div>
              <div className="text-[10px] text-muted-foreground">Price goes higher</div>
            </button>
            <button
              onClick={() => setDirection("down")}
              disabled={!!activeTrade}
              className={`relative h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 disabled:opacity-50 ${
                direction === "down"
                  ? "bg-red-500/20 border-red-500/60 x-glow-bear"
                  : "bg-card/40 border-border/60 hover:border-red-500/40"
              }`}
            >
              <TrendingDown className={`size-7 ${direction === "down" ? "x-bear" : "text-muted-foreground"}`} />
              <div className={`text-sm font-bold ${direction === "down" ? "x-bear" : "text-muted-foreground"}`}>DOWN / PUT</div>
              <div className="text-[10px] text-muted-foreground">Price goes lower</div>
            </button>
          </div>
        </div>

        {/* Order panel */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Binary className="size-4 text-amber-400" /> Place Binary Option
          </h2>

          {/* Duration */}
          <div className="mb-3">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Duration</label>
            <div className="grid grid-cols-4 gap-1 mt-1">
              {DURATIONS.map((d) => (
                <button
                  key={d.sec}
                  onClick={() => setDuration(d)}
                  disabled={!!activeTrade}
                  className={`py-2 rounded-md text-xs font-medium transition-colors disabled:opacity-50 ${
                    duration.sec === d.sec ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" : "bg-card/40 text-muted-foreground border border-transparent hover:text-foreground"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stake presets */}
          <div className="mb-3">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Stake (USDT)</label>
            <div className="relative mt-1">
              <input
                type="number"
                value={stake}
                onChange={(e) => setStake(Math.max(0, Number(e.target.value)))}
                disabled={!!activeTrade}
                className="w-full h-10 px-3 pr-16 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50 disabled:opacity-50"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">USDT</span>
            </div>
            <div className="grid grid-cols-3 gap-1 mt-2">
              {[50, 100, 250, 500, 1000, 2500].map((s) => (
                <button
                  key={s}
                  onClick={() => setStake(s)}
                  disabled={!!activeTrade}
                  className={`py-1 rounded text-[10px] font-medium transition-colors disabled:opacity-50 ${
                    stake === s ? "bg-amber-500/15 text-amber-400" : "bg-card/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  ${s}
                </button>
              ))}
            </div>
          </div>

          {/* Payout summary */}
          <div className="p-3 rounded-lg bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Direction</span>
              <span className={`font-semibold ${direction === "up" ? "x-bull" : "x-bear"}`}>
                {direction === "up" ? "UP / CALL" : "DOWN / PUT"}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Duration</span>
              <span className="font-medium">{duration.label}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Multiplier</span>
              <span className="font-medium tabular">{multiplier.toFixed(2)}x</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Stake</span>
              <span className="font-medium tabular">${stake.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t border-amber-500/20">
              <span className="text-muted-foreground">Potential Payout</span>
              <span className="font-bold tabular x-bull">${payout.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Profit if correct</span>
              <span className="font-medium tabular x-bull">+${profitPotential.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={placeTrade}
            disabled={!quote || !!activeTrade || stake <= 0}
            className={`mt-3 w-full h-11 rounded-lg font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              direction === "up"
                ? "bg-green-500 hover:bg-green-400 text-black x-glow-bull"
                : "bg-red-500 hover:bg-red-400 text-white x-glow-bear"
            }`}
          >
            {activeTrade ? (
              <>
                <Clock className="size-4 animate-spin" />
                Active — {remaining}s
              </>
            ) : (
              <>
                <Zap className="size-4" />
                Place {direction === "up" ? "CALL" : "PUT"} · ${stake}
              </>
            )}
          </button>

          <div className="mt-3 pt-3 border-t border-border/40 text-[10px] text-muted-foreground space-y-1">
            <div className="flex justify-between"><span>Min stake</span><span className="tabular">$10</span></div>
            <div className="flex justify-between"><span>Max stake</span><span className="tabular">$10,000</span></div>
            <div className="flex justify-between"><span>Settlement</span><span>Instant at expiry</span></div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="x-panel rounded-2xl p-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Activity className="size-4 text-amber-400" /> Your Recent Binary Options History
        </h2>
        <div className="overflow-x-auto x-scroll">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/40">
                <th className="text-left py-2">Trade ID</th>
                <th className="text-left py-2">Pair</th>
                <th className="text-left py-2">Direction</th>
                <th className="text-right py-2">Stake</th>
                <th className="text-right py-2 hidden sm:table-cell">Entry</th>
                <th className="text-right py-2 hidden sm:table-cell">Exit</th>
                <th className="text-right py-2">Payout</th>
                <th className="text-right py-2">Result</th>
                <th className="text-left py-2 hidden md:table-cell">Time</th>
              </tr>
            </thead>
            <tbody>
              {history.map((t) => (
                <tr key={t.id} className="border-b border-border/30 last:border-0 hover:bg-accent/30 transition-colors text-sm">
                  <td className="py-2.5 font-mono text-xs">{t.id}</td>
                  <td className="py-2.5 font-medium">{t.pair}</td>
                  <td className="py-2.5">
                    <span className={`inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded ${t.direction === "up" ? "x-bull x-bg-bull" : "x-bear x-bg-bear"}`}>
                      {t.direction === "up" ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                      {t.direction.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2.5 text-right tabular">${t.stake}</td>
                  <td className="py-2.5 text-right tabular text-xs hidden sm:table-cell">{t.entryPrice.toFixed(2)}</td>
                  <td className="py-2.5 text-right tabular text-xs hidden sm:table-cell">{t.exitPrice?.toFixed(2) ?? "—"}</td>
                  <td className={`py-2.5 text-right tabular font-medium ${t.payout > 0 ? "x-bull" : "x-bear"}`}>
                    {t.payout > 0 ? `+$${t.payout}` : `$0`}
                  </td>
                  <td className="py-2.5 text-right">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${
                      t.result === "win" ? "text-green-400 bg-green-500/10" : "text-red-400 bg-red-500/10"
                    }`}>
                      {t.result}
                    </span>
                  </td>
                  <td className="py-2.5 text-xs text-muted-foreground hidden md:table-cell">{t.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout tiers info */}
      <div className="x-panel rounded-2xl p-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Trophy className="size-4 text-amber-400" /> High Payout Returns
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {PAYOUT_TIERS.map((tier) => (
            <div key={tier.stake} className="p-3 rounded-lg bg-card/40 border border-border/40 text-center">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Stake</div>
              <div className="text-base font-bold tabular">${tier.stake}</div>
              <div className="my-1 text-amber-400">↓</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Payout</div>
              <div className="text-base font-bold tabular x-bull">${tier.payout}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[10px] text-muted-foreground text-center">
          Higher stakes unlock higher multipliers. Trade responsibly — binary options carry significant risk.
        </div>
      </div>
    </div>
  );
}
