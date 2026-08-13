import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromSession } from "@/lib/auth";

export const runtime = "nodejs";

// Approve or reject a pending withdrawal
export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const { transactionId, action, memo } = body as {
      transactionId?: string;
      action?: "approve" | "reject";
      memo?: string;
    };

    if (!transactionId || !action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "transactionId and action (approve|reject) are required." },
        { status: 400 }
      );
    }

    const tx = await db.transaction.findUnique({
      where: { id: transactionId },
      include: { user: { select: { email: true, name: true } } },
    });
    if (!tx) {
      return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
    }
    if (tx.status !== "pending") {
      return NextResponse.json(
        { error: `Transaction is already ${tx.status}.` },
        { status: 400 }
      );
    }

    if (action === "approve") {
      const updated = await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: "completed",
          completedAt: new Date(),
          memo: memo ?? "Approved by admin",
        },
      });

      await db.notification.create({
        data: {
          userId: tx.userId,
          type: "withdraw",
          title: "Withdrawal processed",
          body: `Your withdrawal of ${tx.amount} ${tx.symbol} has been sent.`,
          read: false,
        },
      });

      return NextResponse.json({ transaction: updated, message: "Withdrawal approved." });
    } else {
      const updated = await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: "failed",
          completedAt: new Date(),
          memo: memo ?? "Rejected by admin",
        },
      });

      // Refund the locked amount back to available
      if (tx.assetId) {
        const wallet = await db.wallet.findUnique({
          where: {
            userId_assetId: { userId: tx.userId, assetId: tx.assetId },
          },
        });
        if (wallet) {
          await db.wallet.update({
            where: { id: wallet.id },
            data: {
              lockedInOrder: Number(wallet.lockedInOrder) - Number(tx.amount),
              available: Number(wallet.available) + Number(tx.amount),
            },
          });
        }
      }

      await db.notification.create({
        data: {
          userId: tx.userId,
          type: "withdraw",
          title: "Withdrawal rejected",
          body: `Your withdrawal request was rejected: ${memo ?? "Please contact support."}`,
          read: false,
        },
      });

      return NextResponse.json({ transaction: updated, message: "Withdrawal rejected and refunded." });
    }
  } catch (e) {
    console.error("Withdrawal action error:", e);
    return NextResponse.json({ error: "Failed to process withdrawal action." }, { status: 500 });
  }
}
