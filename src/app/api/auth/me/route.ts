import { NextResponse } from "next/server";
import { getUserFromSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Fetch wallet totals for the sidebar display
    const wallets = await db.wallet.findMany({
      where: { userId: user.id },
      include: { asset: true },
    });

    let totalBalance = 0;
    const holdings = wallets.map((w) => {
      // Use a static price map for valuation (in production this would use live prices)
      const priceMap: Record<string, number> = {
        USDT: 1, USDC: 1, BTC: 67420, ETH: 3284, SOL: 179, AVAX: 38,
        BNB: 612, XRP: 0.52, ADA: 0.45, DOGE: 0.124, LINK: 14.8,
        MATIC: 0.69, DOT: 6.4, LTC: 84, UNI: 9.8, ATOM: 8.1,
      };
      const price = priceMap[w.symbol] ?? 0;
      const value = Number(w.total) * price;
      totalBalance += value;
      return {
        symbol: w.symbol,
        amount: Number(w.total),
        available: Number(w.available),
        lockedInOrder: Number(w.lockedInOrder),
        avgCostUsd: Number(w.avgCostUsd),
        value,
      };
    });

    return NextResponse.json({
      user,
      walletSummary: {
        totalBalance,
        holdingsCount: holdings.filter((h) => h.amount > 0).length,
        holdings,
      },
    });
  } catch (e) {
    console.error("Me error:", e);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
