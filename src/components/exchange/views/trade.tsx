"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CandlestickChart as CandlestickChartIcon,
  TrendingUp,
  TrendingDown,
  Star,
  ChevronDown,
  Wallet,
  Info,
} from "lucide-react";
import {
  usePair,
  useQuote,
  useOrderBook,
  useCandles,
  formatPrice,
  formatUSD,
  getAsset,
} from "../price-engine";
import { assets, portfolio } from "../data";
import { Sparkline } from "../sparkline";

const TIMEFRAMES = ["1m", "5m", "15m", "1h", "4h", "1D"] as const;
type Timeframe = (typeof TIMEFRAMES)[number];

export function TradeView() {
  const { pairSymbol, setPairSymbol } = usePair();
  const quote = useQuote(pairSymbol);
  const book = useOrderBook(pairSymbol);
  const candles = useCandles(pairSymbol);
  const asset = getAsset(pairSymbol);
  const [timeframe, setTimeframe] = useState<Timeframe>("1m");
  const [orderType, setOrderType] = useState<"market" | "limit">("limit");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [pairPickerOpen, setPairPickerOpen] = useState(false);
  const [limitPriceInput, setLimitPriceInput] = useState("");
  const [amount, setAmount] = useState("");
  const [sliderPct, setSliderPct] = useState(0);

  const usdtBalance = portfolio.find((h) => h.symbol === "USDT")?.amount ?? 0;
  const baseBalance = portfolio.find((h) => h.symbol === pairSymbol)?.amount ?? 0;

  // Derived price: market orders use live price; limit orders use input (fallback to live)
  const effectivePrice = orderType === "market"
    ? (quote?.price ?? 0)
    : (parseFloat(limitPriceInput) || quote?.price || 0);
  const limitPrice = orderType === "market"
    ? (quote ? formatPrice(quote.price, pairSymbol) : "")
    : (limitPriceInput || (quote ? formatPrice(quote.price, pairSymbol) : ""));
  const amt = parseFloat(amount) || 0;
  const total = (effectivePrice * amt).toFixed(2);

  // Slider handler - sets amount as percentage of max buyable/sellable
  const handleSlider = (pct: number) => {
    setSliderPct(pct);
    const price = effectivePrice;
    if (side === "buy") {
      const maxAmount = price > 0 ? (usdtBalance * pct) / 100 / price : 0;
      setAmount(maxAmount.toFixed(6));
    } else {
      const maxAmount = (baseBalance * pct) / 100;
      setAmount(maxAmount.toFixed(6));
    }
  };

  const maxBuy = quote ? usdtBalance / quote.price : 0;
  const priceFlash = quote?.price && quote?.prevPrice ? (quote.price > quote.prevPrice ? "up" : quote.price < quote.prevPrice ? "down" : null) : null;

  const spread = book && book.bids.length > 0 && book.asks.length > 0
    ? book.asks[0].price - book.bids[0].price
    : 0;
  const spreadPct = book && book.bids.length > 0 ? (spread / book.bids[0].price) * 100 : 0;

  return (
    <div className="space-y-3">
      {/* Header bar */}
      <div className="x-panel rounded-xl p-3 flex flex-wrap items-center gap-3">
        {/* Pair selector */}
        <div className="relative">
          <button
            onClick={() => setPairPickerOpen((v) => !v)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-card/60 hover:bg-card border border-border/60 transition-colors"
          >
            {asset && (
              <div
                className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs"
                style={{ background: asset.color }}
              >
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
            {pairPickerOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPairPickerOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-0 top-12 z-50 w-72 x-panel-elevated rounded-xl overflow-hidden max-h-96 flex flex-col"
                >
                  <div className="p-2 border-b border-border/60">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">Select market</div>
                  </div>
                  <div className="overflow-y-auto x-scroll">
                    {assets.filter((a) => a.type !== "stablecoin").map((a) => (
                      <button
                        key={a.symbol}
                        onClick={() => {
                          setPairSymbol(a.symbol);
                          setPairPickerOpen(false);
                          setAmount("");
                          setLimitPriceInput("");
                          setSliderPct(0);
                        }}
                        className={`w-full flex items-center gap-2.5 p-2.5 hover:bg-accent/40 transition-colors text-left ${
                          a.symbol === pairSymbol ? "bg-amber-500/10" : ""
                        }`}
                      >
                        <div
                          className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs"
                          style={{ background: a.color }}
                        >
                          {a.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{a.symbol}<span className="text-muted-foreground text-xs">/USDT</span></div>
                          <div className="text-[10px] text-muted-foreground">{a.name}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Price info */}
        {quote && (
          <div className="flex items-center gap-4 ml-1">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Last Price</div>
              <div className={`text-base font-bold tabular ${priceFlash === "up" ? "x-bull" : priceFlash === "down" ? "x-bear" : ""}`}>
                ${formatPrice(quote.price, pairSymbol)}
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">24h Change</div>
              <div className={`text-sm tabular font-semibold ${quote.change24h >= 0 ? "x-bull" : "x-bear"}`}>
                {quote.change24h >= 0 ? "+" : ""}{quote.change24h.toFixed(2)}%
              </div>
            </div>
            <div className="hidden md:block">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">24h High</div>
              <div className="text-sm tabular">${formatPrice(quote.high24h, pairSymbol)}</div>
            </div>
            <div className="hidden md:block">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">24h Low</div>
              <div className="text-sm tabular">${formatPrice(quote.low24h, pairSymbol)}</div>
            </div>
            <div className="hidden lg:block">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">24h Volume</div>
              <div className="text-sm tabular">{formatUSD(quote.volume24h)}</div>
            </div>
          </div>
        )}

        <div className="flex-1" />

        {/* Timeframe selector */}
        <div className="flex items-center gap-0.5 bg-card/40 rounded-lg p-0.5 border border-border/40">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                timeframe === tf ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Main grid: chart | order book | order form */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px_320px] gap-3">
        {/* Chart */}
        <div className="x-panel rounded-xl p-3 lg:col-span-1 lg:row-span-2 order-2 lg:order-1">
          <CandlestickChartInner
            candles={candles}
            symbol={pairSymbol}
            timeframe={timeframe}
            change24h={quote?.change24h ?? 0}
          />
        </div>

        {/* Order book */}
        <div className="x-panel rounded-xl p-3 order-3 lg:order-2 max-h-[500px]">
          <OrderBookView book={book} symbol={pairSymbol} spread={spread} spreadPct={spreadPct} />
        </div>

        {/* Order form */}
        <div className="x-panel rounded-xl p-3 order-1 lg:order-3">
          <OrderForm
            side={side}
            setSide={setSide}
            orderType={orderType}
            setOrderType={setOrderType}
            limitPrice={limitPrice}
            setLimitPrice={setLimitPriceInput}
            amount={amount}
            setAmount={setAmount}
            total={total}
            sliderPct={sliderPct}
            handleSlider={handleSlider}
            usdtBalance={usdtBalance}
            baseBalance={baseBalance}
            pairSymbol={pairSymbol}
            currentPrice={quote?.price ?? 0}
          />
        </div>
      </div>

      {/* Open orders / balances row */}
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="x-panel rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Wallet className="size-4 text-amber-400" /> Your Balances
          </h3>
          <div className="space-y-1.5">
            {portfolio.filter((h) => h.amount > 0).map((h) => {
              const a = assets.find((x) => x.symbol === h.symbol);
              if (!a) return null;
              return (
                <div key={h.symbol} className="flex items-center gap-3 py-1.5 text-xs">
                  <div className="size-6 rounded-full flex items-center justify-center font-bold text-white" style={{ background: a.color }}>
                    <span className="text-[10px]">{a.icon}</span>
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">{a.symbol}</span>
                    <span className="text-muted-foreground ml-1">{a.name}</span>
                  </div>
                  <div className="text-right tabular">
                    <div>{h.amount.toLocaleString()} {a.symbol}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="x-panel rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Info className="size-4 text-cyan-400" /> Market Info
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <Info2 label="Network" value={asset?.network ?? "—"} />
            <Info2 label="Type" value={asset?.type ?? "—"} capitalize />
            <Info2 label="Supply" value={asset?.supply ?? "—"} />
            <Info2 label="Decimals" value={String(asset?.decimals ?? 0)} />
            <Info2 label="Market Cap" value={quote ? formatUSD(quote.marketCap) : "—"} />
            <Info2 label="24h Volume" value={quote ? formatUSD(quote.volume24h) : "—"} />
          </div>
          {quote && (
            <div className="mt-3 pt-3 border-t border-border/40">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">7-tick trend</div>
              <Sparkline data={quote.sparkline} width={280} height={48} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info2({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-sm font-medium tabular ${capitalize ? "capitalize" : ""}`}>{value}</div>
    </div>
  );
}

// ============ Candlestick Chart ============

function CandlestickChartInner({
  candles,
  symbol,
  timeframe,
  change24h,
}: {
  candles: import("../price-engine").Candle[];
  symbol: string;
  timeframe: string;
  change24h: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [hoverCandle, setHoverCandle] = useState<number | null>(null);

  useEffect(() => {
    const update = () => {
      if (ref.current) setWidth(ref.current.clientWidth - 24);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const height = 360;
  const padding = { top: 16, right: 60, bottom: 28, left: 8 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const { min, max, candleWidth, candleGap, priceToY, timeToX, ticks } = useMemo(() => {
    if (candles.length === 0) {
      return { min: 0, max: 1, candleWidth: 0, candleGap: 0, priceToY: () => 0, timeToX: () => 0, ticks: [] as number[] };
    }
    const allHigh = Math.max(...candles.map((c) => c.high));
    const allLow = Math.min(...candles.map((c) => c.low));
    const range = allHigh - allLow;
    const pad = range * 0.1;
    const min = allLow - pad;
    const max = allHigh + pad;
    const cw = Math.max(2, (chartWidth / candles.length) * 0.7);
    const gap = (chartWidth / candles.length) * 0.3;
    const priceToY = (p: number) => padding.top + chartHeight - ((p - min) / (max - min)) * chartHeight;
    const timeToX = (i: number) => padding.left + i * (cw + gap) + cw / 2;
    const ticks: number[] = [];
    for (let i = 0; i <= 5; i++) {
      ticks.push(min + ((max - min) * i) / 5);
    }
    return { min, max, candleWidth: cw, candleGap: gap, priceToY, timeToX, ticks };
  }, [candles, chartWidth, chartHeight, padding.left, padding.top]);

  if (candles.length === 0) {
    return <div ref={ref} className="h-[360px] flex items-center justify-center text-sm text-muted-foreground">Loading chart...</div>;
  }

  const up = change24h >= 0;
  const lastCandle = candles[candles.length - 1];
  const lastPrice = lastCandle.close;

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <CandlestickChartIcon className="size-4 text-amber-400" />
          <span className="text-xs font-semibold">{symbol}/USDT · {timeframe}</span>
        </div>
        <div className={`flex items-center gap-1 text-xs ${up ? "x-bull" : "x-bear"}`}>
          {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
          {up ? "+" : ""}{change24h.toFixed(2)}%
        </div>
      </div>

      <svg
        width={width}
        height={height}
        onMouseLeave={() => setHoverCandle(null)}
      >
        {/* Grid lines */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={priceToY(t)}
              y2={priceToY(t)}
              stroke="rgba(255,255,255,0.04)"
              strokeWidth={1}
              strokeDasharray="2,4"
            />
            <text
              x={width - padding.right + 6}
              y={priceToY(t) + 4}
              fill="rgba(255,255,255,0.4)"
              fontSize={10}
              className="tabular"
            >
              ${formatPrice(t, symbol)}
            </text>
          </g>
        ))}

        {/* Candles */}
        {candles.map((c, i) => {
          const x = timeToX(i);
          const isUp = c.close >= c.open;
          const color = isUp ? "#16c784" : "#ea3943";
          const bodyTop = priceToY(Math.max(c.open, c.close));
          const bodyBottom = priceToY(Math.min(c.open, c.close));
          const bodyH = Math.max(1, bodyBottom - bodyTop);
          const isHover = hoverCandle === i;
          return (
            <g
              key={i}
              onMouseEnter={() => setHoverCandle(i)}
              style={{ cursor: "crosshair" }}
            >
              {/* hover highlight */}
              {isHover && (
                <rect
                  x={x - candleWidth / 2 - 2}
                  y={padding.top}
                  width={candleWidth + 4}
                  height={chartHeight}
                  fill="rgba(255,255,255,0.04)"
                />
              )}
              {/* wick */}
              <line
                x1={x}
                x2={x}
                y1={priceToY(c.high)}
                y2={priceToY(c.low)}
                stroke={color}
                strokeWidth={1}
              />
              {/* body */}
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyH}
                fill={color}
                opacity={isHover ? 1 : 0.85}
              />
            </g>
          );
        })}

        {/* Last price line */}
        <g>
          <line
            x1={padding.left}
            x2={width - padding.right}
            y1={priceToY(lastPrice)}
            y2={priceToY(lastPrice)}
            stroke={up ? "#16c784" : "#ea3943"}
            strokeWidth={1}
            strokeDasharray="4,2"
            opacity={0.7}
          />
          <rect
            x={width - padding.right}
            y={priceToY(lastPrice) - 9}
            width={56}
            height={18}
            fill={up ? "#16c784" : "#ea3943"}
          />
          <text
            x={width - padding.right + 28}
            y={priceToY(lastPrice) + 4}
            fill="white"
            fontSize={10}
            textAnchor="middle"
            fontWeight="bold"
            className="tabular"
          >
            ${formatPrice(lastPrice, symbol)}
          </text>
        </g>

        {/* Time axis - sparse labels */}
        {candles.map((c, i) => {
          if (i % Math.ceil(candles.length / 6) !== 0) return null;
          const d = new Date(c.time);
          const label = `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
          return (
            <text
              key={`t-${i}`}
              x={timeToX(i)}
              y={height - 10}
              fill="rgba(255,255,255,0.4)"
              fontSize={10}
              textAnchor="middle"
            >
              {label}
            </text>
          );
        })}
      </svg>

      {/* Hover tooltip */}
      {hoverCandle !== null && candles[hoverCandle] && (
        <div className="absolute top-12 left-4 x-panel-elevated rounded-lg p-2.5 text-[10px] grid grid-cols-2 gap-x-4 gap-y-1 pointer-events-none">
          <div className="text-muted-foreground">O</div><div className="tabular font-medium">{formatPrice(candles[hoverCandle].open, symbol)}</div>
          <div className="text-muted-foreground">H</div><div className="tabular font-medium x-bull">{formatPrice(candles[hoverCandle].high, symbol)}</div>
          <div className="text-muted-foreground">L</div><div className="tabular font-medium x-bear">{formatPrice(candles[hoverCandle].low, symbol)}</div>
          <div className="text-muted-foreground">C</div><div className="tabular font-medium">{formatPrice(candles[hoverCandle].close, symbol)}</div>
          <div className="text-muted-foreground">Vol</div><div className="tabular font-medium">{candles[hoverCandle].volume.toFixed(1)}</div>
        </div>
      )}
    </div>
  );
}

// ============ Order Book ============

function OrderBookView({
  book,
  symbol,
  spread,
  spreadPct,
}: {
  book: import("../price-engine").OrderBook | undefined;
  symbol: string;
  spread: number;
  spreadPct: number;
}) {
  if (!book) return <div className="text-sm text-muted-foreground text-center py-8">Loading book...</div>;

  const maxTotal = Math.max(
    ...book.bids.map((b) => b.total),
    ...book.asks.map((a) => a.total)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold">Order Book</h3>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Live</span>
      </div>

      {/* Headers */}
      <div className="grid grid-cols-3 gap-1 text-[10px] uppercase tracking-wider text-muted-foreground py-1 border-b border-border/40">
        <div>Price</div>
        <div className="text-right">Amount</div>
        <div className="text-right">Total</div>
      </div>

      {/* Asks (reversed: lowest ask at bottom near mid) */}
      <div className="space-y-0.5 py-1">
        {[...book.asks].reverse().slice(0, 8).map((a, i) => (
          <div
            key={`a-${i}`}
            className="grid grid-cols-3 gap-1 text-[11px] py-0.5 px-1 relative tabular"
          >
            <div className="absolute inset-0 x-depth-ask" style={{ width: `${(a.total / maxTotal) * 100}%`, marginLeft: "auto", right: 0 }} />
            <div className="relative x-bear font-medium">${formatPrice(a.price, symbol)}</div>
            <div className="relative text-right">{a.amount.toFixed(4)}</div>
            <div className="relative text-right text-muted-foreground">{a.total.toFixed(2)}</div>
          </div>
        ))}
      </div>

      {/* Spread */}
      <div className="my-1 py-1.5 px-2 bg-card/40 rounded text-center border-y border-border/40">
        <div className="text-base font-bold tabular">
          ${formatPrice(book.bids[0]?.price ?? 0, symbol)}
        </div>
        <div className="text-[10px] text-muted-foreground tabular">
          Spread: ${formatPrice(spread, symbol)} ({spreadPct.toFixed(3)}%)
        </div>
      </div>

      {/* Bids */}
      <div className="space-y-0.5 py-1">
        {book.bids.slice(0, 8).map((b, i) => (
          <div
            key={`b-${i}`}
            className="grid grid-cols-3 gap-1 text-[11px] py-0.5 px-1 relative tabular"
          >
            <div className="absolute inset-0 x-depth-bid" style={{ width: `${(b.total / maxTotal) * 100}%`, left: 0 }} />
            <div className="relative x-bull font-medium">${formatPrice(b.price, symbol)}</div>
            <div className="relative text-right">{b.amount.toFixed(4)}</div>
            <div className="relative text-right text-muted-foreground">{b.total.toFixed(2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ Order Form ============

function OrderForm({
  side,
  setSide,
  orderType,
  setOrderType,
  limitPrice,
  setLimitPrice,
  amount,
  setAmount,
  total,
  sliderPct,
  handleSlider,
  usdtBalance,
  baseBalance,
  pairSymbol,
  currentPrice,
}: {
  side: "buy" | "sell";
  setSide: (s: "buy" | "sell") => void;
  orderType: "market" | "limit";
  setOrderType: (t: "market" | "limit") => void;
  limitPrice: string;
  setLimitPrice: (s: string) => void;
  amount: string;
  setAmount: (s: string) => void;
  total: string;
  sliderPct: number;
  handleSlider: (pct: number) => void;
  usdtBalance: number;
  baseBalance: number;
  pairSymbol: string;
  currentPrice: number;
}) {
  const isBuy = side === "buy";
  const placeOrder = () => {
    alert(`${side.toUpperCase()} order placed: ${amount} ${pairSymbol} @ ${orderType === "market" ? "market" : `$${limitPrice}`} (Total: $${total})`);
    setAmount("");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Place Order</h3>
        <div className="flex items-center gap-0.5 bg-card/40 rounded-md p-0.5">
          <button
            onClick={() => setOrderType("limit")}
            className={`px-2 py-0.5 rounded text-[11px] font-medium ${orderType === "limit" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
          >
            Limit
          </button>
          <button
            onClick={() => setOrderType("market")}
            className={`px-2 py-0.5 rounded text-[11px] font-medium ${orderType === "market" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
          >
            Market
          </button>
        </div>
      </div>

      {/* Buy/Sell toggle */}
      <div className="grid grid-cols-2 gap-1 p-0.5 bg-card/40 rounded-lg mb-3">
        <button
          onClick={() => setSide("buy")}
          className={`py-2 rounded-md text-sm font-semibold transition-colors ${
            isBuy ? "bg-green-500/20 text-green-400 border border-green-500/40" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide("sell")}
          className={`py-2 rounded-md text-sm font-semibold transition-colors ${
            !isBuy ? "bg-red-500/20 text-red-400 border border-red-500/40" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sell
        </button>
      </div>

      {/* Available balance */}
      <div className="flex items-center justify-between text-[11px] mb-2">
        <span className="text-muted-foreground">Available</span>
        <span className="tabular font-medium">
          {isBuy ? `${usdtBalance.toFixed(2)} USDT` : `${baseBalance.toFixed(6)} ${pairSymbol}`}
        </span>
      </div>

      {/* Limit price */}
      <div className="mb-2">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Price (USDT)</label>
        <div className="relative mt-1">
          <input
            type="number"
            value={limitPrice}
            onChange={(e) => setLimitPrice(e.target.value)}
            disabled={orderType === "market"}
            placeholder="0.00"
            className="w-full h-9 px-3 pr-12 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50 disabled:opacity-50"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">USDT</span>
        </div>
      </div>

      {/* Amount */}
      <div className="mb-2">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Amount ({pairSymbol})</label>
        <div className="relative mt-1">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full h-9 px-3 pr-16 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">{pairSymbol}</span>
        </div>
      </div>

      {/* Slider */}
      <div className="mb-3 px-1">
        <input
          type="range"
          min={0}
          max={100}
          value={sliderPct}
          onChange={(e) => handleSlider(Number(e.target.value))}
          className="w-full accent-amber-500 h-1"
          style={{
            background: `linear-gradient(to right, ${isBuy ? "#16c784" : "#ea3943"} ${sliderPct}%, rgba(255,255,255,0.1) ${sliderPct}%)`,
            borderRadius: "4px",
          }}
        />
        <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
          {[0, 25, 50, 75, 100].map((p) => (
            <button
              key={p}
              onClick={() => handleSlider(p)}
              className="hover:text-foreground transition-colors"
            >
              {p}%
            </button>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="mb-3">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Total (USDT)</label>
        <div className="relative mt-1">
          <input
            type="text"
            value={total}
            readOnly
            placeholder="0.00"
            className="w-full h-9 px-3 pr-12 rounded-lg bg-card/40 border border-border/60 text-sm tabular text-muted-foreground"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">USDT</span>
        </div>
      </div>

      {/* Place order button */}
      <button
        onClick={placeOrder}
        disabled={!amount || parseFloat(amount) <= 0}
        className={`w-full h-10 rounded-lg font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
          isBuy
            ? "bg-green-500 hover:bg-green-400 text-black x-glow-bull"
            : "bg-red-500 hover:bg-red-400 text-white x-glow-bear"
        }`}
      >
        {isBuy ? "Buy" : "Sell"} {pairSymbol}
      </button>

      <div className="mt-3 pt-3 border-t border-border/40 text-[10px] text-muted-foreground space-y-1">
        <div className="flex justify-between"><span>Maker Fee</span><span className="tabular">0.10%</span></div>
        <div className="flex justify-between"><span>Taker Fee</span><span className="tabular">0.15%</span></div>
        <div className="flex justify-between"><span>Est. Fee</span><span className="tabular text-amber-400">{total ? `$${(parseFloat(total) * 0.001).toFixed(2)}` : "—"}</span></div>
      </div>
    </div>
  );
}
