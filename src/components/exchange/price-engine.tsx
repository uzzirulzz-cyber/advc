"use client";

import { useEffect, useRef, useState, useCallback, createContext, useContext } from "react";
import { assets, type Asset } from "./data";

// ============ Types ============

export interface Quote {
  symbol: string;
  price: number;
  prevPrice: number;
  change24h: number;       // percent
  changeAbs24h: number;    // absolute
  high24h: number;
  low24h: number;
  volume24h: number;       // in USDT
  marketCap: number;       // in USDT
  sparkline: number[];     // last ~30 ticks
  lastUpdate: number;
}

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number; // cumulative
}

export interface OrderBook {
  bids: OrderBookLevel[]; // sorted desc by price
  asks: OrderBookLevel[]; // sorted asc by price
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// ============ Helpers ============

const randomWalk = (prev: number, volatilityPct: number) => {
  const drift = (Math.random() - 0.5) * 2 * volatilityPct;
  return Math.max(0.0001, prev * (1 + drift / 100));
};

const fmtPrice = (price: number, decimals: number) => {
  if (price >= 1000) return price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return price.toFixed(decimals);
};

// ============ Engine ============

class PriceEngine {
  private quotes: Map<string, Quote> = new Map();
  private listeners: Set<(q: Map<string, Quote>) => void> = new Set();
  private bookListeners: Map<string, Set<(b: OrderBook) => void>> = new Map();
  private candleListeners: Map<string, Set<(c: Candle[]) => void>> = new Map();
  private interval: ReturnType<typeof setInterval> | null = null;
  private candles: Map<string, Candle[]> = new Map();
  private books: Map<string, OrderBook> = new Map();

  constructor() {
    // seed initial quotes
    for (const a of assets) {
      const baseVol = a.type === "stablecoin" ? 0.02 : a.symbol === "BTC" ? 0.08 : a.symbol === "ETH" ? 0.12 : 0.25;
      const change24h = a.type === "stablecoin" ? 0.01 : (Math.random() - 0.45) * 8;
      const price = a.basePrice;
      const high = price * (1 + Math.abs(change24h) / 100 + 0.01);
      const low = price * (1 - Math.abs(change24h) / 100 - 0.01);

      // seed sparkline with 30 historical points
      const sparkline: number[] = [];
      let p = price * (1 - change24h / 100);
      for (let i = 0; i < 30; i++) {
        p = randomWalk(p, baseVol);
        sparkline.push(p);
      }
      sparkline[sparkline.length - 1] = price;

      this.quotes.set(a.symbol, {
        symbol: a.symbol,
        price,
        prevPrice: price,
        change24h,
        changeAbs24h: price * (change24h / 100),
        high24h: high,
        low24h: low,
        volume24h: a.type === "stablecoin" ? 5_000_000_000 : Math.random() * 4_000_000_000 + 200_000_000,
        marketCap: price * (a.type === "stablecoin" ? 100_000_000_000 : Math.random() * 1_000_000_000 + 50_000_000),
        sparkline,
        lastUpdate: Date.now(),
      });

      // seed candles (60 candles, 1-minute resolution, ending now)
      const candles: Candle[] = [];
      let lastClose = price * (1 - change24h / 100);
      const now = Date.now();
      for (let i = 60; i >= 0; i--) {
        const open = lastClose;
        let high = open;
        let low = open;
        let close = open;
        for (let j = 0; j < 5; j++) {
          close = randomWalk(close, baseVol * 0.6);
          high = Math.max(high, close);
          low = Math.min(low, close);
        }
        candles.push({
          time: now - i * 60_000,
          open,
          high,
          low,
          close,
          volume: Math.random() * 100 + 20,
        });
        lastClose = close;
      }
      // last candle close == current price
      candles[candles.length - 1].close = price;
      this.candles.set(a.symbol, candles);

      // seed order book
      this.regenerateOrderBook(a.symbol, price);
    }
  }

  private regenerateOrderBook(symbol: string, midPrice: number) {
    const asset = assets.find((a) => a.symbol === symbol);
    if (!asset) return;
    const decimals = asset.decimals;
    const spread = midPrice * 0.0005; // 5 bps
    const bids: OrderBookLevel[] = [];
    const asks: OrderBookLevel[] = [];
    let bidTotal = 0;
    let askTotal = 0;
    const step = midPrice * 0.0008;
    for (let i = 0; i < 14; i++) {
      const bidPrice = midPrice - spread / 2 - step * i;
      const askPrice = midPrice + spread / 2 + step * i;
      const bidAmount = Math.random() * (asset.type === "stablecoin" ? 200000 : 5) + 0.01;
      const askAmount = Math.random() * (asset.type === "stablecoin" ? 200000 : 5) + 0.01;
      bidTotal += bidAmount;
      askTotal += askAmount;
      bids.push({ price: bidPrice, amount: bidAmount, total: bidTotal });
      asks.push({ price: askPrice, amount: askAmount, total: askTotal });
    }
    this.books.set(symbol, { bids, asks });
  }

  start() {
    if (this.interval) return;
    this.interval = setInterval(() => this.tick(), 1500);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  private tick() {
    for (const a of assets) {
      const q = this.quotes.get(a.symbol);
      if (!q) continue;
      const vol = a.type === "stablecoin" ? 0.015 : a.symbol === "BTC" ? 0.06 : a.symbol === "ETH" ? 0.09 : 0.2;
      const newPrice = randomWalk(q.price, vol);
      const prev = q.price;
      // keep 24h change drifting slightly
      const newChange = q.change24h + (Math.random() - 0.5) * 0.15;
      const sparkline = [...q.sparkline.slice(-29), newPrice];

      const updated: Quote = {
        ...q,
        prevPrice: prev,
        price: newPrice,
        change24h: newChange,
        changeAbs24h: newPrice * (newChange / 100),
        high24h: Math.max(q.high24h, newPrice),
        low24h: Math.min(q.low24h, newPrice),
        sparkline,
        lastUpdate: Date.now(),
      };
      this.quotes.set(a.symbol, updated);

      // update last candle
      const candles = this.candles.get(a.symbol);
      if (candles && candles.length > 0) {
        const last = candles[candles.length - 1];
        last.close = newPrice;
        last.high = Math.max(last.high, newPrice);
        last.low = Math.min(last.low, newPrice);
        last.volume += Math.random() * 2;
        // every ~20 ticks, push a new candle
        if (Math.random() < 0.05) {
          candles.push({
            time: Date.now(),
            open: newPrice,
            high: newPrice,
            low: newPrice,
            close: newPrice,
            volume: Math.random() * 50 + 10,
          });
          if (candles.length > 80) candles.shift();
          this.candleListeners.get(a.symbol)?.forEach((cb) => cb([...candles]));
        }
      }

      // regenerate order book less frequently
      if (Math.random() < 0.6) {
        this.regenerateOrderBook(a.symbol, newPrice);
        const book = this.books.get(a.symbol);
        if (book) {
          this.bookListeners.get(a.symbol)?.forEach((cb) => cb(book));
        }
      }
    }

    // notify quote listeners
    const snapshot = new Map(this.quotes);
    this.listeners.forEach((cb) => cb(snapshot));

    // notify candle listeners for the last candle updates
    for (const [symbol, candles] of this.candles) {
      this.candleListeners.get(symbol)?.forEach((cb) => cb([...candles]));
    }
  }

  subscribeQuotes(cb: (q: Map<string, Quote>) => void): () => void {
    this.listeners.add(cb);
    cb(new Map(this.quotes)); // immediate snapshot
    this.start();
    return () => {
      this.listeners.delete(cb);
      if (this.listeners.size === 0) this.stop();
    };
  }

  subscribeOrderBook(symbol: string, cb: (b: OrderBook) => void): () => void {
    if (!this.bookListeners.has(symbol)) this.bookListeners.set(symbol, new Set());
    this.bookListeners.get(symbol)!.add(cb);
    const book = this.books.get(symbol);
    if (book) cb(book);
    this.start();
    return () => {
      this.bookListeners.get(symbol)?.delete(cb);
    };
  }

  subscribeCandles(symbol: string, cb: (c: Candle[]) => void): () => void {
    if (!this.candleListeners.has(symbol)) this.candleListeners.set(symbol, new Set());
    this.candleListeners.get(symbol)!.add(cb);
    const candles = this.candles.get(symbol);
    if (candles) cb([...candles]);
    this.start();
    return () => {
      this.candleListeners.get(symbol)?.delete(cb);
    };
  }

  getQuote(symbol: string): Quote | undefined {
    return this.quotes.get(symbol);
  }

  getAllQuotes(): Map<string, Quote> {
    return new Map(this.quotes);
  }
}

// Singleton
let engineInstance: PriceEngine | null = null;
function getEngine() {
  if (typeof window === "undefined") return null;
  if (!engineInstance) engineInstance = new PriceEngine();
  return engineInstance;
}

// ============ React Hooks ============

export function useAllQuotes(): Map<string, Quote> {
  const [quotes, setQuotes] = useState<Map<string, Quote>>(new Map());
  useEffect(() => {
    const engine = getEngine();
    if (!engine) return;
    const unsub = engine.subscribeQuotes((q) => setQuotes(q));
    return unsub;
  }, []);
  return quotes;
}

export function useQuote(symbol: string): Quote | undefined {
  const all = useAllQuotes();
  return all.get(symbol);
}

export function useOrderBook(symbol: string): OrderBook | undefined {
  const [book, setBook] = useState<OrderBook | undefined>(undefined);
  useEffect(() => {
    const engine = getEngine();
    if (!engine) return;
    const unsub = engine.subscribeOrderBook(symbol, (b) => setBook(b));
    return unsub;
  }, [symbol]);
  return book;
}

export function useCandles(symbol: string): Candle[] {
  const [candles, setCandles] = useState<Candle[]>([]);
  useEffect(() => {
    const engine = getEngine();
    if (!engine) return;
    const unsub = engine.subscribeCandles(symbol, (c) => setCandles(c));
    return unsub;
  }, [symbol]);
  return candles;
}

export function getAsset(symbol: string): Asset | undefined {
  return assets.find((a) => a.symbol === symbol);
}

export function formatPrice(price: number, symbol: string): string {
  const a = getAsset(symbol);
  const decimals = a?.decimals ?? 2;
  return fmtPrice(price, decimals);
}

export function formatUSD(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

// ============ Context for current pair ============

interface PairContextValue {
  pairSymbol: string; // base symbol, e.g. "BTC"
  setPairSymbol: (s: string) => void;
}

const PairContext = createContext<PairContextValue>({
  pairSymbol: "BTC",
  setPairSymbol: () => {},
});

export function PairProvider({ children }: { children: React.ReactNode }) {
  const [pairSymbol, setPairSymbol] = useState("BTC");
  const setPair = useCallback((s: string) => setPairSymbol(s), []);
  return (
    <PairContext.Provider value={{ pairSymbol, setPairSymbol: setPair }}>
      {children}
    </PairContext.Provider>
  );
}

export function usePair() {
  return useContext(PairContext);
}
