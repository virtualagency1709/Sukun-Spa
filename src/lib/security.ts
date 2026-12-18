import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import type { NextRequest } from "next/server";

const ADMIN_COOKIE_NAME = "sukun_admin_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "sukun-spa-dev-secret-please-set-JWT_SECRET-in-production";
  return new TextEncoder().encode(secret);
}

/**
 * Strips HTML tags and trims unsafe control characters from user input.
 */
export function sanitizeText(input: unknown, maxLen = 500): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Normalizes Indian / international phone numbers to digits + optional leading +.
 */
export function sanitizePhone(input: unknown): string {
  if (typeof input !== "string") return "";
  const cleaned = input.replace(/[^\d+]/g, "").trim();
  return cleaned.slice(0, 16);
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * In-memory sliding window rate limiter per IP + route key.
 */
const rateLimitStore = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(key) || []).filter(
    (t) => now - t < windowMs
  );

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] || now;
    const retryAfterSec = Math.ceil((windowMs - (now - oldest)) / 1000);
    rateLimitStore.set(key, timestamps);
    return { allowed: false, retryAfterSec: Math.max(1, retryAfterSec) };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Basic CSRF / Origin protection for state-changing requests.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true; // Non-browser clients / curl
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

/**
 * Verifies admin credentials against ADMIN_EMAIL + ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD).
 */
export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const expectedEmail = (
    process.env.ADMIN_EMAIL || "admin@sukunspa.in"
  ).toLowerCase();
  if (email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash && hash.startsWith("$2")) {
    return bcrypt.compare(password, hash);
  }

  const plain = process.env.ADMIN_PASSWORD || "SukunAdmin@2026";
  const a = Buffer.from(password);
  const b = Buffer.from(plain);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function signAdminToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<{ email: string; role: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.email === "string" && payload.role === "admin") {
      return { email: payload.email, role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminFromRequest(
  req: NextRequest
): Promise<{ email: string; role: string } | null> {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (cookieToken) {
    return verifyAdminToken(cookieToken);
  }
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return verifyAdminToken(authHeader.slice(7));
  }
  return null;
}

export { ADMIN_COOKIE_NAME };
