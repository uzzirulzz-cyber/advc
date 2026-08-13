"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Shield,
  Wallet,
  Binary,
  RefreshCw,
  Loader2,
  ChevronRight,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useAuth } from "../auth/auth-context";

interface AdminStats {
  totalUsers: number;
  newUsers24h: number;
  activeTradesCount: number;
  totalOrders: number;
  pendingOrders: number;
  pendingWithdrawals: number;
  pendingDeposits: number;
  pendingKyc: number;
  totalBinaryTrades: number;
  activeBinaryTrades: number;
  totalTransactions: number;
  volume24h: number;
  supportThreadsOpen: number;
  totalAssets: number;
  activeAssets: number;
}

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  country: string | null;
  tier: string;
  status: string;
  invitationCode: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  kyc: { level: string; identityVerified: boolean } | null;
  _count: { wallets: number; orders: number; binaryTrades: number; transactions: number };
}

interface PendingWithdrawal {
  id: string;
  type: string;
  symbol: string | null;
  amount: number;
  usdValue: number;
  status: string;
  initiatedAt: string;
  toAddress: string | null;
  user: { id: string; email: string; name: string | null; tier: string };
}

interface PendingKyc {
  id: string;
  level: string;
  documentType: string | null;
  submittedAt: string | null;
  user: { id: string; email: string; name: string | null; country: string | null };
}

interface AdminData {
  isStaff: boolean;
  stats: AdminStats;
  recentUsers: AdminUser[];
  recentTransactions: Array<{
    id: string;
    type: string;
    symbol: string | null;
    amount: number;
    usdValue: number;
    status: string;
    initiatedAt: string;
    user: { email: string; name: string | null };
  }>;
  pendingWithdrawals: PendingWithdrawal[];
  pendingKyc: PendingKyc[];
}

export function AdminView() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "users" | "kyc" | "withdrawals">("overview");

  // Users tab state
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPages, setUsersPages] = useState(1);

  // Action state
  const [acting, setActing] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) {
        const j = await res.json();
        setError(j.error ?? "Failed to load admin data.");
        return;
      }
      const j = await res.json();
      setData(j);
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("page", String(userPage));
      params.set("limit", "15");
      const res = await fetch(`/api/admin/users?${params}`, { cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      setUsers(j.users);
      setUsersTotal(j.pagination.total);
      setUsersPages(j.pagination.totalPages);
    } catch {
      // ignore
    } finally {
      setUsersLoading(false);
    }
  }, [search, userPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (tab === "users") fetchUsers();
  }, [tab, fetchUsers]);

  const handleKycAction = async (kycId: string, action: "approve" | "reject") => {
    setActing(kycId);
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kycId, action }),
      });
      const j = await res.json();
      if (!res.ok) {
        setActionMsg({ type: "err", text: j.error ?? "Action failed." });
      } else {
        setActionMsg({ type: "ok", text: action === "approve" ? "KYC approved." : "KYC rejected." });
        await fetchData();
      }
    } catch {
      setActionMsg({ type: "err", text: "Network error." });
    } finally {
      setActing(null);
      setTimeout(() => setActionMsg(null), 3000);
    }
  };

  const handleWithdrawalAction = async (txId: string, action: "approve" | "reject") => {
    setActing(txId);
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: txId, action }),
      });
      const j = await res.json();
      if (!res.ok) {
        setActionMsg({ type: "err", text: j.error ?? "Action failed." });
      } else {
        setActionMsg({ type: "ok", text: action === "approve" ? "Withdrawal approved." : "Withdrawal rejected & refunded." });
        await fetchData();
      }
    } catch {
      setActionMsg({ type: "err", text: "Network error." });
    } finally {
      setActing(null);
      setTimeout(() => setActionMsg(null), 3000);
    }
  };

  // Auth gate
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="x-panel rounded-2xl p-10 text-center">
        <Shield className="size-12 text-amber-400 mx-auto mb-3" />
        <h2 className="text-lg font-semibold">Admin access required</h2>
        <p className="text-sm text-muted-foreground mt-1">Sign in to access the admin dashboard.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="x-panel rounded-2xl p-10 text-center">
        <AlertCircle className="size-12 text-red-400 mx-auto mb-3" />
        <h2 className="text-lg font-semibold">Failed to load</h2>
        <p className="text-sm text-muted-foreground mt-1 mb-4">{error}</p>
        <button onClick={fetchData} className="px-4 py-2 rounded-lg bg-amber-500 text-black text-sm font-semibold">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const s = data.stats;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Admin Dashboard
            {!data.isStaff && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold uppercase tracking-wider">
                Demo
              </span>
            )}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Platform overview, user management, and approval queues
          </p>
        </div>
        <button
          onClick={fetchData}
          className="px-3 py-1.5 rounded-lg bg-card/60 border border-border/60 hover:bg-accent/40 text-xs font-medium flex items-center gap-1.5"
        >
          <RefreshCw className="size-3.5" /> Refresh
        </button>
      </div>

      {/* Action message */}
      {actionMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
            actionMsg.type === "ok" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
          }`}
        >
          {actionMsg.type === "ok" ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
          {actionMsg.text}
        </motion.div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <KpiCard icon={Users} label="Total Users" value={s.totalUsers.toLocaleString()} subtext={`+${s.newUsers24h} in 24h`} color="amber" />
        <KpiCard icon={Activity} label="Active Sessions" value={s.activeTradesCount.toLocaleString()} subtext="Online now" color="green" />
        <KpiCard icon={TrendingUp} label="24h Volume" value={`$${(s.volume24h / 1000).toFixed(1)}K`} subtext="Trade buys" color="cyan" />
        <KpiCard icon={Binary} label="Binary Trades" value={s.totalBinaryTrades.toLocaleString()} subtext={`${s.activeBinaryTrades} active`} color="gold" />
        <KpiCard icon={Wallet} label="Transactions" value={s.totalTransactions.toLocaleString()} subtext={`${s.totalAssets} assets`} color="magenta" />
      </div>

      {/* Pending items alert row */}
      {(s.pendingWithdrawals > 0 || s.pendingKyc > 0 || s.pendingDeposits > 0 || s.pendingOrders > 0) && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <PendingCard icon={ArrowUpRight} label="Pending Withdrawals" count={s.pendingWithdrawals} color="red" onClick={() => setTab("withdrawals")} />
          <PendingCard icon={Shield} label="Pending KYC" count={s.pendingKyc} color="amber" onClick={() => setTab("kyc")} />
          <PendingCard icon={ArrowDownRight} label="Pending Deposits" count={s.pendingDeposits} color="blue" />
          <PendingCard icon={Clock} label="Open Orders" count={s.pendingOrders} color="cyan" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-card/40 rounded-lg p-1 border border-border/40 w-fit overflow-x-auto x-scroll">
        {([
          { k: "overview", label: "Overview" },
          { k: "users", label: `Users (${s.totalUsers})` },
          { k: "kyc", label: `KYC Queue (${s.pendingKyc})` },
          { k: "withdrawals", label: `Withdrawals (${s.pendingWithdrawals})` },
        ] as const).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              tab === t.k ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Recent users */}
          <div className="x-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Users className="size-4 text-amber-400" /> Recent Users
              </h2>
              <button onClick={() => setTab("users")} className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1">
                View all <ChevronRight className="size-3" />
              </button>
            </div>
            <div className="space-y-1">
              {data.recentUsers.length === 0 && (
                <div className="text-xs text-muted-foreground text-center py-6">No users yet.</div>
              )}
              {data.recentUsers.map((u) => (
                <div key={u.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                  <div className="size-8 rounded-full bg-amber-500/20 flex items-center justify-center text-xs font-bold text-amber-400">
                    {(u.name ?? u.email)[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{u.name ?? u.email}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{u.email}</div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      u.status === "active" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                    }`}>{u.status}</span>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{u.tier}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent transactions */}
          <div className="x-panel rounded-2xl p-4">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Activity className="size-4 text-amber-400" /> Recent Transactions
            </h2>
            <div className="space-y-1">
              {data.recentTransactions.length === 0 && (
                <div className="text-xs text-muted-foreground text-center py-6">No transactions yet.</div>
              )}
              {data.recentTransactions.map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                  <div className={`size-8 rounded-lg flex items-center justify-center ${
                    t.type.includes("win") ? "bg-green-500/15 text-green-400" :
                    t.type.includes("loss") ? "bg-red-500/15 text-red-400" :
                    t.type === "deposit" ? "bg-amber-500/15 text-amber-400" :
                    t.type === "withdraw" ? "bg-blue-500/15 text-blue-400" :
                    "bg-accent text-muted-foreground"
                  }`}>
                    {t.type === "deposit" ? <ArrowDownRight className="size-4" /> :
                     t.type === "withdraw" ? <ArrowUpRight className="size-4" /> :
                     <Activity className="size-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium capitalize">{t.type.replace(/-/g, " ")}</div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {t.user.email} · {new Date(t.initiatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm tabular font-medium">
                      ${Number(t.usdValue).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${
                      t.status === "completed" ? "bg-green-500/10 text-green-400" :
                      t.status === "pending" ? "bg-amber-500/10 text-amber-400" :
                      "bg-red-500/10 text-red-400"
                    }`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="x-panel rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3 gap-3">
            <h2 className="text-sm font-semibold">User Management</h2>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setUserPage(1); }}
                placeholder="Search email, name, code..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          {usersLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-amber-400" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">No users found.</div>
          ) : (
            <>
              <div className="overflow-x-auto x-scroll">
                <table className="w-full">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/40">
                      <th className="text-left py-2">User</th>
                      <th className="text-left py-2 hidden sm:table-cell">Country</th>
                      <th className="text-left py-2">Tier</th>
                      <th className="text-left py-2 hidden md:table-cell">KYC</th>
                      <th className="text-right py-2 hidden sm:table-cell">Activity</th>
                      <th className="text-left py-2">Status</th>
                      <th className="text-right py-2 hidden md:table-cell">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-border/30 last:border-0 hover:bg-accent/30 transition-colors text-sm">
                        <td className="py-2.5">
                          <div className="font-medium truncate max-w-[160px]">{u.name ?? "—"}</div>
                          <div className="text-[10px] text-muted-foreground truncate max-w-[160px]">{u.email}</div>
                        </td>
                        <td className="py-2.5 text-xs text-muted-foreground hidden sm:table-cell">{u.country ?? "—"}</td>
                        <td className="py-2.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">{u.tier}</span>
                        </td>
                        <td className="py-2.5 hidden md:table-cell">
                          {u.kyc ? (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                              u.kyc.identityVerified ? "bg-green-500/10 text-green-400" : "bg-amber-500/10 text-amber-400"
                            }`}>{u.kyc.level}</span>
                          ) : (
                            <span className="text-[10px] text-muted-foreground">None</span>
                          )}
                        </td>
                        <td className="py-2.5 text-right hidden sm:table-cell">
                          <div className="text-[10px] text-muted-foreground tabular">
                            {u._count.orders} orders · {u._count.transactions} txns
                          </div>
                        </td>
                        <td className="py-2.5">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${
                            u.status === "active" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                          }`}>{u.status}</span>
                        </td>
                        <td className="py-2.5 text-[10px] text-muted-foreground hidden md:table-cell">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {usersTotal} user{usersTotal === 1 ? "" : "s"} · page {userPage} of {usersPages}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                    disabled={userPage === 1}
                    className="px-2.5 py-1 rounded-md bg-card/60 border border-border/60 disabled:opacity-40 hover:bg-accent/40 text-xs"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setUserPage((p) => Math.min(usersPages, p + 1))}
                    disabled={userPage === usersPages}
                    className="px-2.5 py-1 rounded-md bg-card/60 border border-border/60 disabled:opacity-40 hover:bg-accent/40 text-xs"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "kyc" && (
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <UserCheck className="size-4 text-amber-400" /> KYC Approval Queue
          </h2>
          {data.pendingKyc.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-12">
              <CheckCircle2 className="size-8 mx-auto mb-2 text-green-400" />
              No pending KYC reviews. You&apos;re all caught up!
            </div>
          ) : (
            <div className="space-y-2">
              {data.pendingKyc.map((k) => (
                <div key={k.id} className="flex items-center gap-3 p-3 rounded-lg bg-card/40 border border-border/40">
                  <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
                    {(k.user.name ?? k.user.email)[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{k.user.name ?? k.user.email}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {k.user.email} · {k.user.country ?? "Unknown"} · Submitted {k.submittedAt ? new Date(k.submittedAt).toLocaleDateString() : "—"}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Document: {k.documentType ?? "Not specified"} · Current level: {k.level}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleKycAction(k.id, "approve")}
                      disabled={acting === k.id}
                      className="px-3 py-1.5 rounded-md bg-green-500/15 text-green-400 hover:bg-green-500/25 text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {acting === k.id ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle2 className="size-3" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleKycAction(k.id, "reject")}
                      disabled={acting === k.id}
                      className="px-3 py-1.5 rounded-md bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      <XCircle className="size-3" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "withdrawals" && (
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <ArrowUpRight className="size-4 text-amber-400" /> Withdrawal Approval Queue
          </h2>
          {data.pendingWithdrawals.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-12">
              <CheckCircle2 className="size-8 mx-auto mb-2 text-green-400" />
              No pending withdrawals. You&apos;re all caught up!
            </div>
          ) : (
            <div className="space-y-2">
              {data.pendingWithdrawals.map((w) => (
                <div key={w.id} className="flex items-center gap-3 p-3 rounded-lg bg-card/40 border border-border/40">
                  <div className="size-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <ArrowUpRight className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">
                      {w.amount} {w.symbol}
                      <span className="text-muted-foreground ml-1.5">(${w.usdValue.toLocaleString("en-US", { maximumFractionDigits: 0 })})</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {w.user.email} · {w.user.tier} · {new Date(w.initiatedAt).toLocaleString()}
                    </div>
                    {w.toAddress && (
                      <div className="text-[10px] text-muted-foreground font-mono truncate mt-0.5">
                        → {w.toAddress}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleWithdrawalAction(w.id, "approve")}
                      disabled={acting === w.id}
                      className="px-3 py-1.5 rounded-md bg-green-500/15 text-green-400 hover:bg-green-500/25 text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {acting === w.id ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle2 className="size-3" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleWithdrawalAction(w.id, "reject")}
                      disabled={acting === w.id}
                      className="px-3 py-1.5 rounded-md bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      <XCircle className="size-3" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  subtext,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  subtext: string;
  color: "amber" | "green" | "cyan" | "gold" | "magenta";
}) {
  const accentMap = {
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    green: "text-green-400 bg-green-500/10 border-green-500/20",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    gold: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    magenta: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="x-panel rounded-xl p-3"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`size-7 rounded-lg flex items-center justify-center border ${accentMap[color]}`}>
          <Icon className="size-3.5" />
        </div>
      </div>
      <div className="text-lg font-bold tabular">{value}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">{label}</div>
      <div className="text-[10px] text-muted-foreground">{subtext}</div>
    </motion.div>
  );
}

function PendingCard({
  icon: Icon,
  label,
  count,
  color,
  onClick,
}: {
  icon: typeof Users;
  label: string;
  count: number;
  color: "red" | "amber" | "blue" | "cyan";
  onClick?: () => void;
}) {
  const colorMap = {
    red: "text-red-400 bg-red-500/10 border-red-500/20",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  };
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-xl border ${colorMap[color]} ${
        onClick ? "hover:opacity-80 transition-opacity text-left w-full" : ""
      }`}
    >
      <Icon className="size-5 shrink-0" />
      <div className="flex-1">
        <div className="text-lg font-bold tabular">{count}</div>
        <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      </div>
      {count > 0 && <div className="size-2 rounded-full bg-current animate-pulse" />}
    </Comp>
  );
}
