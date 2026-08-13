"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { TopBar } from "@/components/exchange/topbar";
import { Sidebar, type ViewKey } from "@/components/exchange/sidebar";
import { Footer } from "@/components/exchange/footer";
import { Dashboard } from "@/components/exchange/views/dashboard";
import { MarketsView } from "@/components/exchange/views/markets";
import { TradeView } from "@/components/exchange/views/trade";
import { PortfolioView } from "@/components/exchange/views/portfolio";
import { WalletView } from "@/components/exchange/views/wallet";
import { BinaryView } from "@/components/exchange/views/binary";
import { RewardsView } from "@/components/exchange/views/rewards";
import { SettingsView } from "@/components/exchange/views/settings";
import { AdminView } from "@/components/exchange/views/admin";
import { SupportChat } from "@/components/exchange/support-chat";
import { NotificationsPanel } from "@/components/exchange/notifications-panel";
import { PairProvider } from "@/components/exchange/price-engine";
import { AuthProvider, useAuth } from "@/components/exchange/auth/auth-context";
import { AuthModal } from "@/components/exchange/auth/auth-modal";

function AppContent() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const { user } = useAuth();

  const openAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  // Views that require authentication
  const requiresAuth = ["portfolio", "wallet", "rewards", "settings", "admin"].includes(view);
  const showAuthGate = requiresAuth && !user;

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        onOpenSupport={() => setSupportOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        sidebarOpen={sidebarOpen}
        onOpenAuth={openAuth}
        setView={setView}
      />

      <div className="flex flex-1">
        <Sidebar
          view={view}
          setView={setView}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onOpenAuth={openAuth}
        />

        <main className="flex-1 min-w-0 px-3 md:px-6 py-4 md:py-6">
          {showAuthGate ? (
            <AuthGateView onOpenAuth={openAuth} />
          ) : (
            <>
              {view === "dashboard" && <Dashboard setView={setView} />}
              {view === "markets" && <MarketsView setView={setView} />}
              {view === "trade" && <TradeView />}
              {view === "portfolio" && <PortfolioView setView={setView} />}
              {view === "wallet" && <WalletView />}
              {view === "binary" && <BinaryView />}
              {view === "rewards" && <RewardsView />}
              {view === "support" && (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Support</h1>
                    <p className="text-xs text-muted-foreground mt-1">Get help from our 24/7 support team</p>
                  </div>
                  <div className="x-panel rounded-2xl p-8 text-center">
                    <div className="size-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4">
                      <svg className="size-8 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 18v-6a9 9 0 0118 0v6" />
                        <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-semibold">Need help? We&apos;re here 24/7</h2>
                    <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-md mx-auto">
                      Our support team typically replies within 2 minutes. Open the chat to start a conversation.
                    </p>
                    <button
                      onClick={() => setSupportOpen(true)}
                      className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-colors"
                    >
                      Open Live Chat
                    </button>
                  </div>

                  <div className="grid md:grid-cols-3 gap-3">
                    <div className="x-panel rounded-xl p-4">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Email Support</div>
                      <div className="text-sm font-medium mt-1">support@nextrade.io</div>
                      <div className="text-[10px] text-muted-foreground mt-1">Replies within 4 hours</div>
                    </div>
                    <div className="x-panel rounded-xl p-4">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Help Center</div>
                      <div className="text-sm font-medium mt-1">200+ articles & guides</div>
                      <div className="text-[10px] text-amber-400 mt-1">Browse →</div>
                    </div>
                    <div className="x-panel rounded-xl p-4">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Community</div>
                      <div className="text-sm font-medium mt-1">Telegram · Discord · X</div>
                      <div className="text-[10px] text-amber-400 mt-1">Join →</div>
                    </div>
                  </div>
                </div>
              )}
              {view === "settings" && <SettingsView onOpenAuth={openAuth} />}
              {view === "admin" && <AdminView />}
            </>
          )}
        </main>
      </div>

      <Footer />

      {/* Slide-over panels */}
      <SupportChat open={supportOpen} onClose={() => setSupportOpen(false)} />
      <NotificationsPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />

      {/* Auth modal */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
      />

      {/* Floating support button */}
      {!supportOpen && (
        <button
          onClick={() => setSupportOpen(true)}
          className="fixed bottom-6 right-6 z-30 size-14 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-2xl x-glow-gold flex items-center justify-center transition-all hover:scale-105"
          aria-label="Open support chat"
        >
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
          </svg>
          <span className="absolute top-0 right-0 size-3 rounded-full bg-green-500 border-2 background-border" />
        </button>
      )}
    </div>
  );
}

function AuthGateView({ onOpenAuth }: { onOpenAuth: (mode: "login" | "signup") => void }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="x-panel rounded-2xl p-10 text-center max-w-md">
        <div className="size-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
          <Lock className="size-7 text-amber-400" />
        </div>
        <h2 className="text-lg font-semibold">Sign in required</h2>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          You need an account to access this section. Please sign in or create a free account to continue.
        </p>
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => onOpenAuth("login")}
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuth("signup")}
            className="px-5 py-2.5 rounded-lg bg-card/60 border border-border/60 hover:bg-accent/40 text-sm font-medium transition-colors"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <PairProvider>
        <AppContent />
      </PairProvider>
    </AuthProvider>
  );
}
