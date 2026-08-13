import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number
) => Promise<Buffer>;

const SESSION_COOKIE = "nextrade_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const SCRYPT_KEYLEN = 64;

// ============ Password hashing ============

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, SCRYPT_KEYLEN);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const derived = await scrypt(password, salt, SCRYPT_KEYLEN);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

// ============ Session management ============

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000);
  await db.session.create({
    data: { userId, token, expiresAt },
  });
  return token;
}

export async function destroySession(token: string): Promise<void> {
  await db.session.deleteMany({ where: { token } }).catch(() => {});
}

export async function getUserFromSession(): Promise<{
  id: string;
  email: string;
  name: string | null;
  country: string | null;
  tier: string;
  invitationCode: string;
  avatarColor: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  status: string;
  createdAt: Date;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  if (session.revokedAt) return null;
  if (session.user.status !== "active") return null;

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    country: session.user.country,
    tier: session.user.tier,
    invitationCode: session.user.invitationCode,
    avatarColor: session.user.avatarColor,
    twoFactorEnabled: session.user.twoFactorEnabled,
    emailVerified: session.user.emailVerified,
    status: session.user.status,
    createdAt: session.user.createdAt,
  };
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

// ============ Invitation code generator ============

export function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0, 1
  const part = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `NEXTRADE-${part(4)}-${part(4)}`;
}

// ============ Public user shape (for client) ============

export interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  country: string | null;
  tier: string;
  invitationCode: string;
  avatarColor: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export function toPublicUser(u: {
  id: string;
  email: string;
  name: string | null;
  country: string | null;
  tier: string;
  invitationCode: string;
  avatarColor: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  createdAt: Date;
}): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    country: u.country,
    tier: u.tier,
    invitationCode: u.invitationCode,
    avatarColor: u.avatarColor,
    twoFactorEnabled: u.twoFactorEnabled,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt.toISOString(),
  };
}
