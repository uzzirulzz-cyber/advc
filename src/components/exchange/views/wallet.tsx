"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Shield,
  CheckCircle2,
  Copy,
  QrCode,
  CreditCard,
  Banknote,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { useAllQuotes, formatPrice } from "../price-engine";
import { portfolio, assets, kycStatus, userProfile } from "../data";

type Tab = "balances" | "deposit" | "withdraw" | "kyc";

export function WalletView() {
  const quotes = useAllQuotes();
  const [tab, setTab] = useState<Tab>("balances");
  const [depositAsset, setDepositAsset] = useState("USDT");
  const [depositMethod, setDepositMethod] = useState<"crypto" | "card" | "bank">("crypto");
  const [withdrawAsset, setWithdrawAsset] = useState("USDT");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [copied, setCopied] = useState(false);

  const holdings = portfolio
    .map((h) => {
      const q = quotes.get(h.symbol);
      const a = assets.find((x) => x.symbol === h.symbol);
      if (!q || !a) return null;
      return { ...h, asset: a, quote: q, value: h.amount * q.price };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.value - a.value);

  const totalValue = holdings.reduce((s, h) => s + h.value, 0);

  const mockDepositAddress = "0x7F4a3B9c2E1d8F5b6A9c3E2d1B4f5C6d7E8f9A0b";
  const copyAddress = () => {
    navigator.clipboard?.writeText(mockDepositAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
        <p className="text-xs text-muted-foreground mt-1">Deposit, withdraw, and manage your assets</p>
      </div>

      {/* Total balance banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="x-panel-elevated rounded-2xl p-5 grid sm:grid-cols-3 gap-4"
      >
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Balance</div>
          <div className="text-2xl font-bold tabular mt-1">${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Available</div>
          <div className="text-2xl font-bold tabular mt-1">${(totalValue * 0.85).toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">In Orders</div>
          <div className="text-2xl font-bold tabular mt-1 text-amber-400">${(totalValue * 0.15).toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-card/40 rounded-lg p-1 border border-border/40 w-fit">
        {([
          { k: "balances", label: "Balances", icon: Wallet },
          { k: "deposit", label: "Deposit", icon: ArrowDownToLine },
          { k: "withdraw", label: "Withdraw", icon: ArrowUpFromLine },
          { k: "kyc", label: "KYC", icon: Shield },
        ] as const).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === t.k ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="size-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "balances" && (
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3">Asset Balances</h2>
          <div className="overflow-x-auto x-scroll">
            <table className="w-full">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/40">
                  <th className="text-left py-2">Asset</th>
                  <th className="text-right py-2">Total</th>
                  <th className="text-right py-2 hidden sm:table-cell">Available</th>
                  <th className="text-right py-2 hidden sm:table-cell">In Order</th>
                  <th className="text-right py-2">USD Value</th>
                  <th className="text-right py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => (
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
                    <td className="py-3 text-right text-sm tabular text-muted-foreground hidden sm:table-cell">{(h.amount * 0.85).toFixed(4)} {h.symbol}</td>
                    <td className="py-3 text-right text-sm tabular text-muted-foreground hidden sm:table-cell">{(h.amount * 0.15).toFixed(4)} {h.symbol}</td>
                    <td className="py-3 text-right text-sm tabular font-medium">${h.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>
                    <td className="py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => { setTab("deposit"); setDepositAsset(h.symbol); }}
                          className="px-2 py-1 rounded text-[10px] bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors font-medium"
                        >
                          Deposit
                        </button>
                        <button
                          onClick={() => { setTab("withdraw"); setWithdrawAsset(h.symbol); }}
                          className="px-2 py-1 rounded text-[10px] bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors font-medium"
                        >
                          Withdraw
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "deposit" && (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Asset picker + method */}
          <div className="x-panel rounded-2xl p-4 lg:col-span-1">
            <h2 className="text-sm font-semibold mb-3">Select Asset</h2>
            <div className="space-y-1 max-h-72 overflow-y-auto x-scroll">
              {holdings.map((h) => (
                <button
                  key={h.symbol}
                  onClick={() => setDepositAsset(h.symbol)}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-lg transition-colors ${
                    depositAsset === h.symbol ? "bg-amber-500/10 border border-amber-500/30" : "hover:bg-accent/40 border border-transparent"
                  }`}
                >
                  <div className="size-7 rounded-full flex items-center justify-center font-bold text-white text-xs" style={{ background: h.asset.color }}>
                    {h.asset.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium">{h.symbol}</div>
                    <div className="text-[10px] text-muted-foreground">{h.asset.network}</div>
                  </div>
                </button>
              ))}
            </div>

            <h3 className="text-sm font-semibold mt-4 mb-2">Deposit Method</h3>
            <div className="space-y-1.5">
              {([
                { k: "crypto", label: "Crypto Transfer", desc: "Free · 10-30 min", icon: QrCode },
                { k: "card", label: "Credit/Debit Card", desc: "1.5% fee · Instant", icon: CreditCard },
                { k: "bank", label: "Bank Wire Transfer", desc: "Free · 1-3 business days", icon: Banknote },
              ] as const).map((m) => (
                <button
                  key={m.k}
                  onClick={() => setDepositMethod(m.k)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg border transition-colors text-left ${
                    depositMethod === m.k ? "bg-amber-500/10 border-amber-500/30" : "border-border/40 hover:bg-accent/40"
                  }`}
                >
                  <m.icon className={`size-4 ${depositMethod === m.k ? "text-amber-400" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <div className="text-xs font-medium">{m.label}</div>
                    <div className="text-[10px] text-muted-foreground">{m.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Deposit details */}
          <div className="x-panel rounded-2xl p-4 lg:col-span-2">
            <h2 className="text-sm font-semibold mb-1">Deposit {depositAsset}</h2>
            <p className="text-xs text-muted-foreground mb-4">
              {depositMethod === "crypto" && "Send funds to the address below. Deposits credit after 12 network confirmations."}
              {depositMethod === "card" && "Pay with Visa or Mastercard. Funds credit instantly."}
              {depositMethod === "bank" && "Initiate a wire transfer using the reference below."}
            </p>

            {depositMethod === "crypto" && (
              <>
                {/* QR placeholder */}
                <div className="flex flex-col items-center my-6">
                  <div className="size-44 rounded-xl bg-white p-3">
                    <div
                      className="size-full"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(0deg, black 0 4px, transparent 4px 8px), repeating-linear-gradient(90deg, black 0 4px, transparent 4px 8px)",
                      }}
                    />
                  </div>
                  <div className="mt-2 text-[10px] text-muted-foreground">Scan QR or copy address below</div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Deposit Address</label>
                    <div className="mt-1 flex items-center gap-2">
                      <input
                        readOnly
                        value={mockDepositAddress}
                        className="flex-1 h-10 px-3 rounded-lg bg-card/40 border border-border/60 text-xs font-mono tabular text-muted-foreground"
                      />
                      <button
                        onClick={copyAddress}
                        className="h-10 px-3 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      >
                        {copied ? <CheckCircle2 className="size-4" /> : <Copy className="size-4" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Info label="Network" value={assets.find((a) => a.symbol === depositAsset)?.network ?? "—"} />
                    <Info label="Min Deposit" value="0.0001 BTC" />
                    <Info label="Confirmations" value="12 blocks" />
                    <Info label="Fee" value="Free" />
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex gap-2">
                  <AlertTriangle className="size-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-200/80">
                    Only send {depositAsset} to this address. Sending other assets may result in permanent loss.
                  </div>
                </div>
              </>
            )}

            {depositMethod === "card" && (
              <div className="space-y-3 mt-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Amount (USD)</label>
                  <input type="number" placeholder="100.00" className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50" />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Card Number</label>
                  <input placeholder="4242 4242 4242 4242" className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Expiry</label>
                    <input placeholder="MM / YY" className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-muted-foreground">CVC</label>
                    <input placeholder="123" className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50" />
                  </div>
                </div>
                <button className="w-full h-10 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-colors">
                  Continue to Payment
                </button>
              </div>
            )}

            {depositMethod === "bank" && (
              <div className="space-y-3 mt-4">
                <div className="p-4 rounded-lg bg-card/40 border border-border/60 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Bank</span><span className="font-medium">Standard Chartered</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Account Name</span><span className="font-medium">Brock Exchange Ltd</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Account Number</span><span className="font-mono">01234567890</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">SWIFT/BIC</span><span className="font-mono">SCBLGB2L</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Reference</span><span className="font-mono text-amber-400">{userProfile.invitationCode}</span></div>
                </div>
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/80">
                  Use your invitation code as the transfer reference so we can credit your account.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "withdraw" && (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="x-panel rounded-2xl p-4 lg:col-span-2">
            <h2 className="text-sm font-semibold mb-4">Withdraw {withdrawAsset}</h2>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Asset</label>
                <select
                  value={withdrawAsset}
                  onChange={(e) => setWithdrawAsset(e.target.value)}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
                >
                  {holdings.map((h) => (
                    <option key={h.symbol} value={h.symbol}>{h.symbol} — {h.asset.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Destination Address</label>
                <input
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder={`Enter ${withdrawAsset} address`}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm font-mono tabular focus:outline-none focus:border-amber-500/50"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Amount</label>
                <div className="relative mt-1">
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-10 px-3 pr-20 rounded-lg bg-card/60 border border-border/60 text-sm tabular focus:outline-none focus:border-amber-500/50"
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-[10px] bg-accent text-foreground font-medium">
                    MAX
                  </button>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-card/40 border border-border/40 space-y-1.5 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Available</span><span className="tabular">{portfolio.find((h) => h.symbol === withdrawAsset)?.amount.toLocaleString() ?? 0} {withdrawAsset}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Network Fee</span><span className="tabular">0.0001 {withdrawAsset}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Processing Fee</span><span className="tabular">0.10%</span></div>
                <div className="flex justify-between font-medium pt-1 border-t border-border/40"><span>You'll receive</span><span className="tabular">{withdrawAmount || "0.00"} {withdrawAsset}</span></div>
              </div>
              <button className="w-full h-10 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                <Lock className="size-4" />
                Submit Withdrawal Request
              </button>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/80 flex gap-2">
                <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                <span>Withdrawals are processed within 30 minutes during business hours. First-time withdrawals to a new address require 24h security hold.</span>
              </div>
            </div>
          </div>

          <div className="x-panel rounded-2xl p-4">
            <h3 className="text-sm font-semibold mb-3">Security Checklist</h3>
            <div className="space-y-2.5 text-xs">
              {[
                { label: "Email verified", ok: true },
                { label: "Phone verified", ok: true },
                { label: "2FA enabled", ok: true },
                { label: "KYC Tier 2 verified", ok: true },
                { label: "Anti-phishing code set", ok: false },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2">
                  {s.ok ? (
                    <CheckCircle2 className="size-4 text-green-400" />
                  ) : (
                    <div className="size-4 rounded-full border border-amber-500/40" />
                  )}
                  <span className={s.ok ? "" : "text-amber-400"}>{s.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-card/40 border border-border/60">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Daily Withdrawal Limit</div>
              <div className="text-sm font-bold tabular">${kycStatus.dailyLimit.toLocaleString()} USDT</div>
              <div className="mt-2 h-1.5 bg-background/60 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: "12%" }} />
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground tabular">$1,200 used today</div>
            </div>
          </div>
        </div>
      )}

      {tab === "kyc" && (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="x-panel-elevated rounded-2xl p-5 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="size-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <Shield className="size-7 text-black" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Verification Status</div>
                <div className="text-lg font-bold text-green-400">{kycStatus.level}</div>
                <div className="text-xs text-amber-400">{kycStatus.tier}</div>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <Row label="Submitted" value={kycStatus.submittedDate} />
              <Row label="Document" value={kycStatus.documentType} />
              <Row label="Daily Limit" value={`$${kycStatus.dailyLimit.toLocaleString()}`} />
              <Row label="Monthly Limit" value={`$${kycStatus.monthlyLimit.toLocaleString()}`} />
            </div>
            <button className="mt-4 w-full h-9 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-xs font-semibold border border-amber-500/30 transition-colors">
              Upgrade to Tier 3
            </button>
          </div>

          <div className="x-panel rounded-2xl p-4 lg:col-span-2">
            <h2 className="text-sm font-semibold mb-3">Verification Checklist</h2>
            <div className="space-y-2.5">
              {[
                { label: "Email address", desc: userProfile.email, ok: kycStatus.email },
                { label: "Phone number", desc: "+44 ••• ••• 4821", ok: kycStatus.phone },
                { label: "Identity document", desc: "Passport verified", ok: kycStatus.identity },
                { label: "Proof of address", desc: "Utility bill (Aug 2026)", ok: kycStatus.address },
                { label: "Selfie verification", desc: "Liveness check passed", ok: true },
                { label: "Source of funds", desc: "Declared — employment income", ok: true },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 p-2.5 rounded-lg bg-card/40 border border-border/40">
                  <CheckCircle2 className={`size-5 ${s.ok ? "text-green-400" : "text-muted-foreground/30"}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{s.label}</div>
                    <div className="text-[10px] text-muted-foreground">{s.desc}</div>
                  </div>
                  {s.ok ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 font-semibold uppercase tracking-wider">Verified</span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-semibold uppercase tracking-wider">Pending</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-0.5">{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1 border-b border-border/30 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular">{value}</span>
    </div>
  );
}
