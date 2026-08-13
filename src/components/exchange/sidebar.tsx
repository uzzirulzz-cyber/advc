"use client";

import {
  LayoutDashboard,
  CandlestickChart,
  LineChart,
  Wallet,
  Binary,
  Trophy,
  LifeBuoy,
  Settings,
  X,
  Sparkles,
  Shield,
  Gift,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useQuote, formatPrice } from "./price-engine";
import { userProfile, platformStats } from "./data";
import { useAuth } from "./auth/auth-context";

export type ViewKey =
  | "dashboard"
  | "markets"
  | "trade"
  | "portfolio"
  | "wallet"
  | "binary"
  | "rewards"
  | "support"
  | "settings"
  | "admin";

interface SidebarProps {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  open: boolean;
  onClose: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}

const navItems: { key: ViewKey; label: string; icon: typeof LayoutDashboard; badge?: string }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "markets", label: "Markets", icon: CandlestickChart },
  { key: "trade", label: "Trade", icon: LineChart },
  { key: "portfolio", label: "Portfolio", icon: Wallet },
  { key: "wallet", label: "Wallet", icon: Wallet },
  { key: "binary", label: "Binary Options", icon: Binary, badge: "HOT" },
  { key: "rewards", label: "Rewards", icon: Trophy },
  { key: "support", label: "Support", icon: LifeBuoy },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "admin", label: "Admin", icon: ShieldCheck },
];

export function Sidebar({ view, setView, open, onClose, onOpenAuth }: SidebarProps) {
  const btcQuote = useQuote("BTC");
  const { user, wallet, loading } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30"
          />
        )}
      </AnimatePresence>

      <aside
        className={`${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:sticky top-0 md:top-[5.5rem] left-0 z-30 md:z-auto h-screen md:h-[calc(100vh-5.5rem)] w-64 bg-sidebar border-r border-border/60 flex flex-col transition-transform duration-300`}
      >
        {/* Mobile header */}
        <div className="md:hidden flex items-center justify-between h-14 px-4 border-b border-border/60">
          <span className="text-sm font-bold">Menu</span>
          <button onClick={onClose} className="p-2 rounded hover:bg-accent/40">
            <X className="size-4" />
          </button>
        </div>

        {/* Portfolio value summary OR sign-in CTA */}
        {loading ? (
          <div className="hidden md:block p-3 m-3 rounded-xl x-panel">
            <div className="h-3 w-20 bg-muted/30 rounded mb-2 x-shimmer" />
            <div className="h-6 w-32 bg-muted/30 rounded x-shimmer" />
          </div>
        ) : user ? (
          <div className="hidden md:block p-3 m-3 rounded-xl x-panel">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Total Balance
              </span>
              <span className="size-1.5 rounded-full bg-green-500 x-live-dot" />
            </div>
            <div className="mt-1 text-xl font-bold tabular">
              ${(wallet?.totalBalance ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground">
                {wallet?.holdingsCount ?? 0} asset{(wallet?.holdingsCount ?? 0) === 1 ? "" : "s"} held
              </span>
            </div>
          </div>
        ) : (
          <div className="hidden md:block p-3 m-3 rounded-xl x-panel-elevated border-amber-500/20">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Welcome to NEXTRADE
            </div>
            <div className="text-sm font-medium mb-2">Sign in to start trading</div>
            <div className="flex gap-1.5">
              <button
                onClick={() => onOpenAuth("login")}
                className="flex-1 h-8 rounded-md bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth("signup")}
                className="flex-1 h-8 rounded-md bg-card/60 border border-border/60 text-foreground text-xs font-medium hover:bg-accent/40 transition-colors"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto x-scroll px-2 py-2">
          {navItems.map((item) => {
            const active = view === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setView(item.key);
                  onClose();
                }}
                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all my-0.5 ${
                  active
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/40 border border-transparent"
                }`}
              >
                <item.icon
                  className={`size-4.5 ${active ? "text-amber-400" : "text-muted-foreground group-hover:text-foreground"}`}
                />
                <span className="font-medium">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 font-bold tracking-wider">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Promo card */}
        <div className="p-3">
          <div className="rounded-xl p-3 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 relative overflow-hidden">
            <div className="absolute -top-4 -right-4 size-16 rounded-full bg-amber-500/20 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-1.5 text-amber-400">
                <Sparkles className="size-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Earn Rewards</span>
              </div>
              <div className="mt-1.5 text-xs text-muted-foreground">
                Stake USDT and earn up to <span className="text-amber-400 font-semibold">12% APY</span>
              </div>
              <button className="mt-2 w-full h-7 rounded-md bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors">
                Start Staking
              </button>
            </div>
          </div>
        </div>

        {/* Footer status */}
        <div className="px-4 py-3 border-t border-border/60 text-[10px] text-muted-foreground space-y-1">
          <div className="flex items-center justify-between">
            <span>BTC Price</span>
            <span className="tabular">
              ${btcQuote ? formatPrice(btcQuote.price, "BTC") : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>24h Volume</span>
            <span className="tabular">${(platformStats.volume24h / 1e9).toFixed(2)}B</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Shield className="size-2.5" /> KYC
            </span>
            <span className="text-green-400">Verified</span>
          </div>
        </div>
      </aside>
    </>
  );
}
