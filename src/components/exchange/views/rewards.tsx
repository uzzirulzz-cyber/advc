"use client";

import { Trophy, Gift, TrendingUp, Users, Sparkles, ChevronRight, Crown, Star, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { userProfile } from "../data";

export function RewardsView() {
  const currentTier = { name: "Gold Trader", points: 8420, nextTier: "Platinum", pointsToNext: 1580, totalNeeded: 10000 };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          Rewards <Trophy className="size-6 text-amber-400" />
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Earn points for trading, refer friends, and unlock exclusive perks</p>
      </div>

      {/* Tier progress banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="x-panel-elevated rounded-2xl p-5 relative overflow-hidden"
      >
        <div className="absolute -top-16 -right-16 size-48 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="relative grid md:grid-cols-[auto_1fr_auto] gap-5 items-center">
          <div className="size-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
            <Crown className="size-8 text-black" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="text-xl font-bold">{currentTier.name}</div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold uppercase tracking-wider">Current</span>
            </div>
            <div className="mt-2 text-xs text-muted-foreground tabular">
              {currentTier.points.toLocaleString()} / {currentTier.totalNeeded.toLocaleString()} points
            </div>
            <div className="mt-1 h-2 bg-background/60 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(currentTier.points / currentTier.totalNeeded) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300"
              />
            </div>
            <div className="mt-1 text-[10px] text-muted-foreground">
              {currentTier.pointsToNext.toLocaleString()} points to <span className="text-amber-400 font-semibold">{currentTier.nextTier}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Your Points</div>
            <div className="text-3xl font-bold tabular text-amber-400">{currentTier.points.toLocaleString()}</div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Earn points */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Zap className="size-4 text-amber-400" /> Earn More Points
          </h2>
          <div className="space-y-2">
            {[
              { icon: TrendingUp, label: "Trade $1,000 in volume", points: 50, action: "Trade now" },
              { icon: Users, label: "Refer a friend who deposits", points: 500, action: "Share invite" },
              { icon: Gift, label: "Complete KYC Tier 3", points: 250, action: "Verify" },
              { icon: Star, label: "Daily login streak (7 days)", points: 30, action: "Claim" },
              { icon: Sparkles, label: "First binary options trade", points: 100, action: "Trade" },
            ].map((task, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-card/40 border border-border/40">
                <div className="size-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <task.icon className="size-4 text-amber-400" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{task.label}</div>
                  <div className="text-[10px] text-amber-400 tabular">+{task.points} points</div>
                </div>
                <button className="text-xs px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition-colors font-medium flex items-center gap-1">
                  {task.action} <ChevronRight className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Rewards available */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Gift className="size-4 text-amber-400" /> Available Rewards
          </h2>
          <div className="space-y-2">
            {[
              { label: "$10 USDT bonus", cost: 1000, available: true },
              { label: "$50 USDT bonus", cost: 4500, available: true },
              { label: "0.001 BTC (~$67)", cost: 6000, available: true },
              { label: "Trading fee discount (50%)", cost: 3000, available: true },
              { label: "Platinum tier upgrade", cost: 10000, available: false },
              { label: "Exclusive Brock merch box", cost: 15000, available: false },
            ].map((r, i) => (
              <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg border ${r.available ? "bg-card/40 border-border/40" : "bg-card/20 border-border/20 opacity-60"}`}>
                <Gift className={`size-4 ${r.available ? "text-amber-400" : "text-muted-foreground"}`} />
                <div className="flex-1 text-sm font-medium">{r.label}</div>
                <div className="text-xs tabular text-amber-400">{r.cost.toLocaleString()} pts</div>
                <button
                  disabled={!r.available}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                    r.available ? "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25" : "bg-card/60 text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {r.available ? "Redeem" : "Locked"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Referral card */}
      <div className="x-panel rounded-2xl p-5">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Users className="size-4 text-amber-400" /> Refer Friends & Earn
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground">
              Invite friends to Brock Exchange with your exclusive invitation code. You'll earn <span className="text-amber-400 font-semibold">500 points</span> and <span className="text-amber-400 font-semibold">20% of their trading fees</span> — forever.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 px-3 py-2 rounded-lg bg-card/40 border border-border/60 font-mono text-sm text-amber-400">
                {userProfile.invitationCode}
              </div>
              <button
                onClick={() => navigator.clipboard?.writeText(userProfile.invitationCode)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-sm font-semibold transition-colors"
              >
                Copy Code
              </button>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-card/40 border border-border/60 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Friends Referred</div>
            <div className="text-3xl font-bold tabular mt-1">12</div>
            <div className="text-[10px] text-amber-400 mt-1">+3 this month</div>
          </div>
        </div>
      </div>
    </div>
  );
}
