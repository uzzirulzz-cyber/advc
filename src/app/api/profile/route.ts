import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromSession, hashPassword, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const fullUser = await db.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        country: true,
        tier: true,
        invitationCode: true,
        avatarColor: true,
        twoFactorEnabled: true,
        emailVerified: true,
        phoneVerified: true,
        phone: true,
        createdAt: true,
        status: true,
      },
    });

    if (!fullUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user: fullUser });
  } catch (e) {
    console.error("Profile GET error:", e);
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const { name, country, avatarColor } = body as {
      name?: string;
      country?: string;
      avatarColor?: string;
    };

    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        ...(name !== undefined && { name: name.trim() || null }),
        ...(country !== undefined && { country: country.trim() || null }),
        ...(avatarColor !== undefined && { avatarColor }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        country: true,
        tier: true,
        invitationCode: true,
        avatarColor: true,
        twoFactorEnabled: true,
        emailVerified: true,
        phoneVerified: true,
        phone: true,
        createdAt: true,
        status: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (e) {
    console.error("Profile PATCH error:", e);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

// Change password
export async function PUT(req: NextRequest) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const { currentPassword, newPassword } = body as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current and new passwords are required." },
        { status: 400 }
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const fullUser = await db.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!fullUser?.passwordHash) {
      return NextResponse.json(
        { error: "No password set on this account." },
        { status: 400 }
      );
    }

    const valid = await verifyPassword(currentPassword, fullUser.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    const newHash = await hashPassword(newPassword);
    await db.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return NextResponse.json({ message: "Password changed successfully." });
  } catch (e) {
    console.error("Password change error:", e);
    return NextResponse.json(
      { error: "Failed to change password." },
      { status: 500 }
    );
  }
}
