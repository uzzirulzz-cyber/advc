import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { destroySession, clearSessionCookie } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("nextrade_session")?.value;
    if (token) {
      await destroySession(token);
    }
    await clearSessionCookie();
    return NextResponse.json({ message: "Logged out successfully." });
  } catch (e) {
    console.error("Logout error:", e);
    return NextResponse.json(
      { error: "Failed to log out." },
      { status: 500 }
    );
  }
}
