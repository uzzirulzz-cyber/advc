import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashPassword,
  createSession,
  setSessionCookie,
  generateInvitationCode,
  toPublicUser,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, country } = body as {
      name?: string;
      email?: string;
      password?: string;
      country?: string;
    };

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = await db.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Generate unique invitation code
    let invitationCode = generateInvitationCode();
    let codeExists = await db.user.findUnique({ where: { invitationCode } });
    while (codeExists) {
      invitationCode = generateInvitationCode();
      codeExists = await db.user.findUnique({ where: { invitationCode } });
    }

    const passwordHash = await hashPassword(password);

    // Create user + empty USDT wallet (so wallet view works)
    const user = await db.user.create({
      data: {
        email: normalizedEmail,
        name: name?.trim() || null,
        country: country?.trim() || null,
        passwordHash,
        invitationCode,
        tier: "Bronze",
        avatarColor: "#f7b500",
        emailVerified: false,
        status: "active",
      },
    });

    // Create empty USDT wallet for the new user
    const usdtAsset = await db.asset.findUnique({ where: { symbol: "USDT" } });
    if (usdtAsset) {
      await db.wallet.create({
        data: {
          userId: user.id,
          assetId: usdtAsset.id,
          symbol: "USDT",
          total: 0,
          available: 0,
          lockedInOrder: 0,
          avgCostUsd: 1,
        },
      });
    }

    // Create welcome notification
    await db.notification.create({
      data: {
        userId: user.id,
        type: "system",
        title: "Welcome to NEXTRADE!",
        body: "Your account has been created. Complete KYC verification to unlock higher limits and start trading.",
        read: false,
      },
    });

    // Create session
    const token = await createSession(user.id);
    await setSessionCookie(token);

    return NextResponse.json({
      user: toPublicUser(user),
      message: "Account created successfully.",
    });
  } catch (e) {
    console.error("Register error:", e);
    return NextResponse.json(
      { error: "Failed to create account. Please try again." },
      { status: 500 }
    );
  }
}
