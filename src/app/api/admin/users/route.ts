import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const status = searchParams.get("status") ?? ""; // active | frozen | suspended
    const tier = searchParams.get("tier") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { invitationCode: { contains: search, mode: "insensitive" } },
      ];
    }
    if (status) where.status = status;
    if (tier) where.tier = tier;

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          country: true,
          tier: true,
          status: true,
          invitationCode: true,
          twoFactorEnabled: true,
          emailVerified: true,
          phoneVerified: true,
          createdAt: true,
          kyc: { select: { level: true, identityVerified: true } },
          _count: {
            select: {
              wallets: true,
              orders: true,
              binaryTrades: true,
              transactions: true,
            },
          },
        },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (e) {
    console.error("Admin users error:", e);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}
