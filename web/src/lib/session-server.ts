import crypto from "node:crypto";
import type { AuthUser, UserRole } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/auth";

export const SESSION_COOKIE_NAME = "aegis_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const DEV_SESSION_SECRET_SYMBOL = Symbol.for(
  "aegis.dev.ephemeralSessionSecret"
);
const MIN_PRODUCTION_SECRET_LENGTH = 32;

function getSessionSecret(): string {
  const configured = process.env.AEGIS_SESSION_SECRET?.trim();
  const isProductionOrVercel =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

  if (configured) {
    if (
      isProductionOrVercel &&
      configured.length < MIN_PRODUCTION_SECRET_LENGTH
    ) {
      throw new Error(
        `AEGIS_SESSION_SECRET must be at least ${MIN_PRODUCTION_SECRET_LENGTH} characters in production.`
      );
    }
    return configured;
  }

  if (isProductionOrVercel) {
    throw new Error(
      "AEGIS_SESSION_SECRET environment variable is required in production."
    );
  }

  // Local development only (`next dev`): ephemeral random secret per process,
  // never a hardcoded public fallback key committed to the repository.
  const globalStore = globalThis as typeof globalThis & {
    [DEV_SESSION_SECRET_SYMBOL]?: string;
  };
  if (!globalStore[DEV_SESSION_SECRET_SYMBOL]) {
    globalStore[DEV_SESSION_SECRET_SYMBOL] = crypto
      .randomBytes(32)
      .toString("base64");
  }
  return globalStore[DEV_SESSION_SECRET_SYMBOL];
}

interface SessionPayload {
  user: AuthUser;
  iat: number;
  exp: number;
}

export function signSessionToken(user: AuthUser): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    user,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AuthUser | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed?.user?.id || !parsed.exp || parsed.exp < now) {
      return null;
    }
    return parsed.user;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 32);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function buildSessionCookieHeader(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function isValidRole(role: unknown): role is UserRole {
  return role === "freelancer" || role === "client" || role === "arbiter";
}

export function findDemoAccountByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const entries = Object.values(DEMO_ACCOUNTS);
  return entries.find((acc) => acc.email.toLowerCase() === normalized) || null;
}

export function generateDeterministicStellarAddress(
  seed: string,
  role: UserRole
): string {
  const prefix = role === "client" ? "GB" : role === "arbiter" ? "GC" : "GA";
  const digest = crypto
    .createHash("sha256")
    .update(`aegis-stellar-account:${role}:${seed}`)
    .digest("hex")
    .toUpperCase()
    .replace(/[^A-Z2-7]/g, "A");
  return (prefix + digest + "AEGISSTELLARVAULT2026ABCDEFGHIJKLMNOPQRSTUVWXYZ").slice(
    0,
    56
  );
}
