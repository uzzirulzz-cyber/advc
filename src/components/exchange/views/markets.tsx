"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search, Star, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useAllQuotes, formatPrice, formatUSD, usePair } from "../price-engine";
import { assets, marketsTabFilters, type MarketsFilter } from "../data";
import { Sparkline } from "../sparkline";
import type { ViewKey } from "../sidebar";

interface MarketsViewProps {
  setView: (v: ViewKey) => void;
}

type SortKey = "volume" | "change" | "price" | "name";
type SortDir = "asc" | "desc";

export function MarketsView({ setView }: MarketsViewProps) {
  const quotes = useAllQuotes();
  const { setPairSymbol } = usePair();
  const [filter, setFilter] = useState<MarketsFilter>("All");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("volume");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [favorites, setFavorites] = useState<Set<string>>(new Set(["BTC", "ETH"]));

  const rows = useMemo(() => {
    let list = assets
      .map((a) => ({ asset: a, quote: quotes.get(a.symbol) }))
      .filter((x) => x.quote) as { asset: typeof assets[number]; quote: NonNullable<ReturnType<typeof quotes.get>> }[];

    // search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((x) => x.asset.symbol.toLowerCase().includes(q) || x.asset.name.toLowerCase().includes(q));
    }

    // filter
    switch (filter) {
      case "Featured":
        list = list.filter((x) => x.asset.featured);
        break;
      case "Gainers":
        list = list.filter((x) => x.quote.change24h > 0).sort((a, b) => b.quote.change24h - a.quote.change24h);
        break;
      case "Losers":
        list = list.filter((x) => x.quote.change24h < 0).sort((a, b) => a.quote.change24h - b.quote.change24h);
        break;
      case "DeFi":
        list = list.filter((x) => x.asset.type === "defi");
        break;
      case "Stablecoins":
        list = list.filter((x) => x.asset.type === "stablecoin");
        break;
      case "Meme":
        list = list.filter((x) => x.asset.type === "meme");
        break;
    }

    // sort (skip if already sorted by gainers/losers filter)
    if (filter !== "Gainers" && filter !== "Losers") {
      list.sort((a, b) => {
        let av: number | string, bv: number | string;
        switch (sortKey) {
          case "volume": av = a.quote.volume24h; bv = b.quote.volume24h; break;
          case "change": av = a.quote.change24h; bv = b.quote.change24h; break;
          case "price": av = a.quote.price; bv = b.quote.price; break;
          case "name": av = a.asset.name; bv = b.asset.name; break;
        }
        if (typeof av === "string" && typeof bv === "string") {
          return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        }
        return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
      });
    }

    return list;
  }, [quotes, filter, search, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const toggleFavorite = (symbol: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Markets</h1>
          <p className="text-xs text-muted-foreground mt-1">Live cryptocurrency prices and 24h statistics</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search asset..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 overflow-x-auto x-scroll -mx-1 px-1 pb-1">
        {marketsTabFilters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                : "bg-card/40 text-muted-foreground hover:text-foreground border border-transparent"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="x-panel rounded-2xl overflow-hidden">
        {/* Desktop table */}
        <div className="hidden md:block">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60 text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left py-3 pl-4 pr-2 w-8"></th>
                <th className="text-left py-3 px-2">
                  <button onClick={() => toggleSort("name")} className="flex items-center gap-1 hover:text-foreground">
                    Asset <ArrowUpDown className="size-3" />
                  </button>
                </th>
                <th className="text-right py-3 px-2">
                  <button onClick={() => toggleSort("price")} className="flex items-center gap-1 ml-auto hover:text-foreground">
                    Price <ArrowUpDown className="size-3" />
                  </button>
                </th>
                <th className="text-right py-3 px-2">
                  <button onClick={() => toggleSort("change")} className="flex items-center gap-1 ml-auto hover:text-foreground">
                    24h Change <ArrowUpDown className="size-3" />
                  </button>
                </th>
                <th className="text-right py-3 px-2">24h High</th>
                <th className="text-right py-3 px-2">24h Low</th>
                <th className="text-right py-3 px-2">
                  <button onClick={() => toggleSort("volume")} className="flex items-center gap-1 ml-auto hover:text-foreground">
                    24h Volume <ArrowUpDown className="size-3" />
                  </button>
                </th>
                <th className="text-center py-3 px-2">Last 7 Ticks</th>
                <th className="text-right py-3 pr-4 pl-2">Trade</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ asset, quote }) => {
                const up = quote.change24h >= 0;
                const isFav = favorites.has(asset.symbol);
                return (
                  <tr
                    key={asset.symbol}
                    className="border-b border-border/40 last:border-0 hover:bg-accent/30 transition-colors group"
                  >
                    <td className="py-3 pl-4 pr-2">
                      <button
                        onClick={() => toggleFavorite(asset.symbol)}
                        className={`p-1 rounded transition-colors ${isFav ? "text-amber-400" : "text-muted-foreground/40 hover:text-muted-foreground"}`}
                        aria-label="Toggle favorite"
                      >
                        <Star className={`size-4 ${isFav ? "fill-current" : ""}`} />
                      </button>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="size-8 rounded-full flex items-center justify-center font-bold text-white text-xs"
                          style={{ background: asset.color }}
                        >
                          {asset.icon}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{asset.symbol}<span className="text-muted-foreground">/USDT</span></div>
                          <div className="text-[10px] text-muted-foreground">{asset.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-sm tabular font-medium">${formatPrice(quote.price, asset.symbol)}</span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className={`inline-flex items-center gap-0.5 text-sm tabular font-semibold px-2 py-0.5 rounded ${up ? "x-bull x-bg-bull" : "x-bear x-bg-bear"}`}>
                        {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                        {Math.abs(quote.change24h).toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-xs tabular text-muted-foreground">${formatPrice(quote.high24h, asset.symbol)}</td>
                    <td className="py-3 px-2 text-right text-xs tabular text-muted-foreground">${formatPrice(quote.low24h, asset.symbol)}</td>
                    <td className="py-3 px-2 text-right text-xs tabular text-muted-foreground">{formatUSD(quote.volume24h)}</td>
                    <td className="py-3 px-2 flex justify-center">
                      <Sparkline data={quote.sparkline} width={90} height={28} />
                    </td>
                    <td className="py-3 pr-4 pl-2 text-right">
                      <button
                        onClick={() => {
                          setPairSymbol(asset.symbol);
                          setView("trade");
                        }}
                        className="px-3 py-1.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold transition-colors border border-amber-500/20"
                      >
                        Trade
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-border/40">
          {rows.map(({ asset, quote }) => {
            const up = quote.change24h >= 0;
            const isFav = favorites.has(asset.symbol);
            return (
              <div
                key={asset.symbol}
                className="p-3 hover:bg-accent/30 transition-colors"
                onClick={() => {
                  setPairSymbol(asset.symbol);
                  setView("trade");
                }}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(asset.symbol);
                    }}
                    className={`p-1 ${isFav ? "text-amber-400" : "text-muted-foreground/40"}`}
                  >
                    <Star className={`size-3.5 ${isFav ? "fill-current" : ""}`} />
                  </button>
                  <div
                    className="size-9 rounded-full flex items-center justify-center font-bold text-white text-xs"
                    style={{ background: asset.color }}
                  >
                    {asset.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{asset.symbol}<span className="text-muted-foreground">/USDT</span></div>
                    <div className="text-[10px] text-muted-foreground truncate">{asset.name}</div>
                  </div>
                  <Sparkline data={quote.sparkline} width={56} height={24} />
                  <div className="text-right">
                    <div className="text-sm tabular font-medium">${formatPrice(quote.price, asset.symbol)}</div>
                    <div className={`text-[10px] tabular font-semibold ${up ? "x-bull" : "x-bear"}`}>
                      {up ? "+" : ""}{quote.change24h.toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {rows.length === 0 && (
          <div className="p-12 text-center text-sm text-muted-foreground">
            No markets match your search.
          </div>
        )}
      </div>
    </div>
  );
}
