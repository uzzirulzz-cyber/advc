import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    // In a real app, check if user has admin role.
    // For demo, any logged-in user can view the admin dashboard,
    // but we mark whether they're a real staff member.
    const isStaff = user.email.endsWith("@nextrade.io");

    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Run counts in parallel for performance (uses the new indexes)
    const [
      totalUsers,
      newUsers24h,
      activeTradesCount,
      totalOrders,
      pendingOrders,
      pendingWithdrawals,
      pendingDeposits,
      pendingKyc,
      totalBinaryTrades,
      activeBinaryTrades,
      totalTransactions,
      volume24h,
      supportThreadsOpen,
      totalAssets,
      activeAssets,
    ] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: last24h } } }),
      db.session.count({ where: { expiresAt: { gt: now }, revokedAt: null } }),
      db.order.count(),
      db.order.count({ where: { status: "open" } }),
      db.transaction.count({ where: { type: "withdraw", status: "pending" } }),
      db.transaction.count({ where: { type: "deposit", status: "pending" } }),
      db.kycVerification.count({ where: { identityVerified: false, submittedAt: { not: null } } }),
      db.binaryTrade.count(),
      db.binaryTrade.count({ where: { status: "active" } }),
      db.transaction.count(),
      db.transaction.aggregate({
        where: { type: "trade_buy", completedAt: { gte: last24h } },
        _sum: { usdValue: true },
      }),
      db.supportThread.count({ where: { status: "open" } }),
      db.asset.count(),
      db.asset.count({ where: { isActive: true } }),
    ]);

    // Recent users (last 5)
    const recentUsers = await db.user.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        country: true,
        tier: true,
        status: true,
        createdAt: true,
        kyc: { select: { level: true } },
      },
    });

    // Recent transactions (last 8)
    const recentTransactions = await db.transaction.findMany({
      take: 8,
      orderBy: { initiatedAt: "desc" },
      include: {
        user: { select: { email: true, name: true } },
      },
    });

    // Pending withdrawals (for approval queue)
    const pendingWithdrawalList = await db.transaction.findMany({
      where: { type: "withdraw", status: "pending" },
      orderBy: { initiatedAt: "asc" },
      take: 10,
      include: {
        user: { select: { id: true, email: true, name: true, tier: true } },
      },
    });

    // Pending KYC reviews
    const pendingKycList = await db.kycVerification.findMany({
      where: { identityVerified: false, submittedAt: { not: null } },
      orderBy: { submittedAt: "asc" },
      take: 10,
      include: {
        user: { select: { id: true, email: true, name: true, country: true } },
      },
    });

    return NextResponse.json({
      isStaff,
      stats: {
        totalUsers,
        newUsers24h,
        activeTradesCount,
        totalOrders,
        pendingOrders,
        pendingWithdrawals,
        pendingDeposits,
        pendingKyc,
        totalBinaryTrades,
        activeBinaryTrades,
        totalTransactions,
        volume24h: volume24h._sum.usdValue ?? 0,
        supportThreadsOpen,
        totalAssets,
        activeAssets,
      },
      recentUsers: recentUsers.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      })),
      recentTransactions: recentTransactions.map((t) => ({
        ...t,
        initiatedAt: t.initiatedAt.toISOString(),
        completedAt: t.completedAt?.toISOString() ?? null,
      })),
      pendingWithdrawals: pendingWithdrawalList.map((t) => ({
        id: t.id,
        type: t.type,
        symbol: t.symbol,
        amount: Number(t.amount),
        usdValue: Number(t.usdValue),
        status: t.status,
        initiatedAt: t.initiatedAt.toISOString(),
        toAddress: t.toAddress,
        user: t.user,
      })),
      pendingKyc: pendingKycList.map((k) => ({
        id: k.id,
        level: k.level,
        documentType: k.documentType,
        submittedAt: k.submittedAt?.toISOString() ?? null,
        user: k.user,
      })),
    });
  } catch (e) {
    console.error("Admin stats error:", e);
    return NextResponse.json({ error: "Failed to load admin data." }, { status: 500 });
  }
}
