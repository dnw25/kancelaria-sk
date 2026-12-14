import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Admin login. Production: Supabase Auth with required TOTP (aal2) and the admins table.
// Without Supabase (USE_MEMORY_DB=1, dev and e2e): one account from ADMIN_EMAIL / ADMIN_PASSWORD /
// ADMIN_TOTP_SECRET, held in an HMAC-signed cookie.

export type Admin = { id: string };
export const usesSupabaseAuth = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

const LOCAL_ID = "00000000-0000-0000-0000-000000000001";
const SESSION = "ks_admin";
const PENDING = "ks_admin_pending"; // password OK, TOTP not yet
const SESSION_HOURS = 12;

function sign(value: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is required for the local admin login.");
  return `${value}.${createHmac("sha256", secret).update(value).digest("base64url")}`;
}
function verifySigned(signed: string | undefined): string | null {
  if (!signed) return null;
  const value = signed.slice(0, signed.lastIndexOf("."));
  const a = Buffer.from(sign(value)), b = Buffer.from(signed);
  return a.length === b.length && timingSafeEqual(a, b) ? value : null;
}
const notExpired = (value: string | null) => value !== null && Number(value) > Date.now();

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function currentAdmin(): Promise<Admin | null> {
  await connection(); // per-request: reads cookies and the clock
  if (usesSupabaseAuth()) {
    const sb = await createClient();
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== "aal2") return null;
    const { data: ok } = await sb.rpc("is_admin");
    return ok ? { id: data.user.id } : null;
  }
  const jar = await cookies();
  return notExpired(verifySigned(jar.get(SESSION)?.value)) ? { id: LOCAL_ID } : null;
}

export async function requireAdmin(): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/logowanie");
  return admin;
}

// Local login helpers (no Supabase).
export async function localPasswordOk(): Promise<void> {
  (await cookies()).set(PENDING, sign(String(Date.now() + 5 * 60_000)), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/admin" });
}
export async function localPasswordPending(): Promise<boolean> {
  return notExpired(verifySigned((await cookies()).get(PENDING)?.value));
}
export async function localStartSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(PENDING);
  jar.set(SESSION, sign(String(Date.now() + SESSION_HOURS * 3600_000)), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_HOURS * 3600,
  });
}
export async function localEndSession(): Promise<void> {
  (await cookies()).delete(SESSION);
}
