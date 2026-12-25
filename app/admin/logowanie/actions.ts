"use server";

import { redirect } from "next/navigation";
import { localEndSession, localPasswordOk, localPasswordPending, localStartSession, safeEqual, usesSupabaseAuth } from "@/lib/auth";
import { clientIp } from "@/lib/client-ip";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { verifyTotp } from "@/lib/totp";

export type LoginState = { step: "password" | "code" | "enroll"; error?: string; factorId?: string; qr?: string; secret?: string };

const WRONG = "Nieprawidłowe dane logowania.";
const LOCKED = "Zbyt wiele nieudanych prób. Logowanie jest zablokowane na 30 minut.";

// Wrong passwords and wrong codes count together. The visitor limit stops one person from trying many accounts.
const MAX_PER_ACCOUNT = 5;
const MAX_PER_VISITOR = 20;
const accountKey = (email: string) => `email:${email.trim().toLowerCase().slice(0, 320)}`;

export async function login(state: LoginState, form: FormData): Promise<LoginState> {
  if (state.step === "password") return password(String(form.get("email")), String(form.get("password")));
  return code(state, String(form.get("code") ?? ""));
}

async function password(email: string, pass: string): Promise<LoginState> {
  const account = accountKey(email), visitor = `ip:${await clientIp()}`;
  if (!(await db().loginAttempt(visitor, MAX_PER_VISITOR)) || !(await db().loginAttempt(account, MAX_PER_ACCOUNT))) return { step: "password", error: LOCKED };
  const passwordOk = () => Promise.all([db().loginAttemptOk(visitor), db().loginAttemptOk(account)]);
  if (!usesSupabaseAuth()) {
    const ok = safeEqual(email, process.env.ADMIN_EMAIL ?? "\0") && safeEqual(pass, process.env.ADMIN_PASSWORD ?? "\0");
    if (!ok) return { step: "password", error: WRONG };
    await passwordOk();
    await localPasswordOk();
    return { step: "code" };
  }
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email, password: pass });
  if (error) return { step: "password", error: WRONG };
  await passwordOk();
  const { data } = await sb.auth.mfa.listFactors();
  const factor = data?.totp?.[0];
  if (factor) return { step: "code", factorId: factor.id };
  // First login: TOTP is required, so enrol it now.
  const { data: enrolled, error: enrollError } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Panel kancelarii", issuer: "Kancelaria Skórski" });
  if (enrollError || !enrolled) return { step: "password", error: "Nie udało się włączyć weryfikacji dwuetapowej. Spróbuj ponownie." };
  return { step: "enroll", factorId: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret };
}

async function code(state: LoginState, value: string): Promise<LoginState> {
  const again = { ...state, error: "Nieprawidłowy kod. Spróbuj ponownie." };
  if (!usesSupabaseAuth()) {
    if (!(await localPasswordPending())) return { step: "password", error: "Sesja logowania wygasła. Zaloguj się ponownie." };
    const account = accountKey(process.env.ADMIN_EMAIL ?? "");
    if (!(await db().loginAttempt(account, MAX_PER_ACCOUNT))) return { step: "password", error: LOCKED };
    if (!verifyTotp(process.env.ADMIN_TOTP_SECRET ?? "", value)) return again;
    await db().clearLoginAttempts(account);
    await localStartSession();
    redirect("/admin/pulpit");
  }
  const sb = await createClient();
  const { data: who } = await sb.auth.getUser();
  if (!who.user?.email) return { step: "password", error: "Sesja logowania wygasła. Zaloguj się ponownie." };
  const account = accountKey(who.user.email);
  if (!(await db().loginAttempt(account, MAX_PER_ACCOUNT))) return { step: "password", error: LOCKED };
  const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: state.factorId!, code: value.replace(/\s/g, "") });
  if (error) return again;
  await db().clearLoginAttempts(account);
  // Say so here, instead of the panel silently sending a non-admin back to this page.
  const { data: isAdmin, error: rpcError } = await sb.rpc("is_admin");
  if (!isAdmin) {
    console.error("Admin login refused: account is not in public.admins", rpcError ?? "");
    await sb.auth.signOut();
    return { step: "password", error: "To konto nie ma dostępu do panelu." };
  }
  redirect("/admin/pulpit");
}

export async function logout() {
  if (usesSupabaseAuth()) await (await createClient()).auth.signOut();
  else await localEndSession();
  redirect("/admin/logowanie");
}
