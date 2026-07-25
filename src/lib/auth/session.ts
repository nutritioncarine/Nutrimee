import "server-only";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "nm_session";
export const DEVICE_COOKIE = "nm_device";

export const SESSION_MAX_AGE = 8 * 60 * 60; // 8 h (voir CLAUDE.md §6.0)
export const PENDING_2FA_MAX_AGE = 10 * 60; // 10 min pour saisir le code
export const DEVICE_MAX_AGE = 30 * 24 * 60 * 60; // "faire confiance à cet ordinateur"

export type SessionStep = "2fa" | "full";

export interface SessionPayload {
  sub: string; // practitionerId
  step: SessionStep;
}

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET manquant ou trop court.");
  return new TextEncoder().encode(s);
}

export async function signSession(payload: SessionPayload, maxAgeSeconds: number): Promise<string> {
  return new SignJWT({ step: payload.step })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(secret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || (payload.step !== "2fa" && payload.step !== "full")) return null;
    return { sub: payload.sub, step: payload.step };
  } catch {
    return null;
  }
}

export async function setSession(practitionerId: string, step: SessionStep): Promise<void> {
  const maxAge = step === "full" ? SESSION_MAX_AGE : PENDING_2FA_MAX_AGE;
  const token = await signSession({ sub: practitionerId, step }, maxAge);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// --- Appareil de confiance -------------------------------------------------

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function newDeviceToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString("hex");
  return { raw, hash: hashToken(raw) };
}

export async function setDeviceCookie(raw: string): Promise<void> {
  const store = await cookies();
  store.set(DEVICE_COOKIE, raw, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DEVICE_MAX_AGE,
  });
}

export async function readDeviceCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(DEVICE_COOKIE)?.value ?? null;
}

export async function clearDeviceCookie(): Promise<void> {
  const store = await cookies();
  store.delete(DEVICE_COOKIE);
}
