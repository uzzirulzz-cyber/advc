"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Shield,
  Gift,
  HelpCircle,
} from "lucide-react";
import { useState } from "react";
import { useAllQuotes, formatPrice } from "./price-engine";
import { assets, notifications as mockNotifications } from "./data";
import { useAuth } from "./auth/auth-context";
import type { ViewKey } from "./sidebar";

interface TopBarProps {
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  onOpenAuth: (mode: "login" | "signup") => void;
  setView: (v: ViewKey) => void;
}

export function TopBar({
  onOpenSupport,
  onOpenNotifications,
  onToggleSidebar,
  sidebarOpen,
  onOpenAuth,
  setView,
}: TopBarProps) {
  const quotes = useAllQuotes();
  const { user, wallet, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const unread = mockNotifications.filter((n) => !n.read).length;

  const tickerAssets = ["BTC", "ETH", "SOL", "AVAX", "BNB", "XRP", "DOGE", "LINK", "ADA", "DOT"];
  const tickerItems = tickerAssets
    .map((s) => ({ s, q: quotes.get(s) }))
    .filter((x) => x.q);
  const doubled = [...tickerItems, ...tickerItems];

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? "?";

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      {/* Top row */}
      <div className="flex h-14 items-center gap-3 px-3 md:px-6">
        <button
          onClick={onToggleSidebar}
          className="md:hidden -ml-1 p-2 rounded-lg hover:bg-accent/40 transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2.5 mr-2">
          <div className="relative size-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(247,181,0,0.4)]">
            <span className="text-black font-black text-base">N</span>
            <div className="absolute inset-0 rounded-lg ring-1 ring-white/20" />
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[15px] font-bold tracking-tight">
              NEX<span className="text-amber-400">TRADE</span>
            </div>
            <div className="text-[9px] text-muted-foreground tracking-[0.2em] uppercase">
              Trade Smarter
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="hidden lg:flex items-center flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search markets, assets, pairs..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden xl:flex items-center gap-1 px-1.5 h-5 rounded border border-border/60 text-[10px] text-muted-foreground bg-background/60">
              ⌘K
            </kbd>
          </div>
        </div>

        <div className="flex-1 lg:flex-none" />

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {/* Live indicator */}
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-card/60 border border-border/60">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full size-2 bg-green-500" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">LIVE</span>
          </div>

          {/* Invitation code — only when logged in */}
          {user && (
            <button
              onClick={() => setView("rewards")}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors"
            >
              <Gift className="size-3.5" />
              <span className="text-[11px] font-semibold">{user.invitationCode}</span>
            </button>
          )}

          {/* Notifications — only when logged in */}
          {user && (
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg hover:bg-accent/40 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="size-5" />
              {unread > 0 && (
                <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold">
                  {unread}
                </span>
              )}
            </button>
          )}

          {/* Support */}
          <button
            onClick={onOpenSupport}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-accent/40 transition-colors text-sm"
            aria-label="Support"
          >
            <HelpCircle className="size-4" />
            <span className="hidden md:inline">Support</span>
          </button>

          {/* Auth area */}
          {!user ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth("login")}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth("signup")}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-sm font-semibold transition-colors"
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-accent/40 transition-colors"
              >
                <div
                  className="size-7 rounded-full flex items-center justify-center text-xs font-bold text-black"
                  style={{ background: user.avatarColor }}
                >
                  {initials}
                </div>
                <div className="hidden md:block leading-tight text-left">
                  <div className="text-[12px] font-medium">{user.name || user.email}</div>
                  <div className="text-[10px] text-amber-400">{user.tier}</div>
                </div>
                <ChevronDown className="size-3.5 text-muted-foreground hidden md:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-12 z-50 w-64 x-panel-elevated rounded-xl overflow-hidden"
                    >
                      <div className="p-3 border-b border-border/60">
                        <div className="text-sm font-semibold">{user.name || "User"}</div>
                        <div className="text-[11px] text-muted-foreground truncate">{user.email}</div>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">
                            {user.tier}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 font-semibold flex items-center gap-1">
                            <Shield className="size-2.5" /> {user.emailVerified ? "Verified" : "Active"}
                          </span>
                        </div>
                      </div>
                      <div className="py-1">
                        {[
                          { icon: User, label: "My Profile", view: "settings" as ViewKey },
                          { icon: Settings, label: "Settings", view: "settings" as ViewKey },
                          { icon: Shield, label: "Security & 2FA", view: "settings" as ViewKey },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={() => { setView(item.view); setProfileOpen(false); }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-accent/40 transition-colors"
                          >
                            <item.icon className="size-4 text-muted-foreground" />
                            {item.label}
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-border/60 py-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="size-4" />
                          Log Out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Ticker */}
      <div className="relative h-8 border-t border-border/40 bg-card/30 overflow-hidden">
        <div className="absolute inset-0 flex items-center">
          <div className="flex items-center gap-6 px-4 x-ticker-track whitespace-nowrap">
            {doubled.map((item, i) => {
              const quote = item.q!;
              const up = quote.change24h >= 0;
              return (
                <div key={`${item.s}-${i}`} className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">{item.s}</span>
                  <span className="tabular text-muted-foreground">${formatPrice(quote.price, item.s)}</span>
                  <span className={`tabular font-medium ${up ? "x-bull" : "x-bear"}`}>
                    {up ? "+" : ""}{quote.change24h.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        {/* edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-background to-transparent pointer-events-none" />
      </div>
    </header>
  );
}
