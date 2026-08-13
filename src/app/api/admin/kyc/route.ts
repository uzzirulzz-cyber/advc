import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromSession } from "@/lib/auth";

export const runtime = "nodejs";

// Approve or reject a KYC submission
export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const { kycId, action, rejectionReason } = body as {
      kycId?: string;
      action?: "approve" | "reject";
      rejectionReason?: string;
    };

    if (!kycId || !action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "kycId and action (approve|reject) are required." },
        { status: 400 }
      );
    }

    const kyc = await db.kycVerification.findUnique({ where: { id: kycId } });
    if (!kyc) {
      return NextResponse.json({ error: "KYC record not found." }, { status: 404 });
    }

    if (action === "approve") {
      const updated = await db.kycVerification.update({
        where: { id: kycId },
        data: {
          level: "tier2",
          identityVerified: true,
          addressVerified: true,
          selfieVerified: true,
          reviewedAt: new Date(),
          reviewedBy: user.id,
          rejectionReason: null,
          dailyLimitUsd: 100000,
          monthlyLimitUsd: 500000,
        },
      });

      // Notify the user
      await db.notification.create({
        data: {
          userId: kyc.userId,
          type: "kyc",
          title: "KYC approved",
          body: "Your Tier 2 verification is complete. Daily limit raised to $100,000.",
          read: false,
        },
      });

      return NextResponse.json({ kyc: updated, message: "KYC approved successfully." });
    } else {
      const updated = await db.kycVerification.update({
        where: { id: kycId },
        data: {
          reviewedAt: new Date(),
          reviewedBy: user.id,
          rejectionReason: rejectionReason ?? "Documents could not be verified.",
        },
      });

      await db.notification.create({
        data: {
          userId: kyc.userId,
          type: "kyc",
          title: "KYC review update",
          body: `Your KYC submission needs attention: ${rejectionReason ?? "Please resubmit with clearer documents."}`,
          read: false,
        },
      });

      return NextResponse.json({ kyc: updated, message: "KYC rejected." });
    }
  } catch (e) {
    console.error("KYC action error:", e);
    return NextResponse.json({ error: "Failed to process KYC action." }, { status: 500 });
  }
}
