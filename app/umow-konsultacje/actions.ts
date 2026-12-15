"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashToken, newToken, sendAdwokatSms, sendRequestEmails, slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import { areas } from "@/content/areas";

export type SubmitState = { error?: string; taken?: boolean; fieldErrors?: Record<string, string> };

const schema = z.object({
  rodzaj: z.string(),
  termin: z.iso.datetime(),
  dziedzina: z.enum([...areas.map((a) => a.slug), "inna", ""]).optional(),
  name: z.string().trim().min(3, "Podaj imię i nazwisko.").max(120),
  phone: z.string().trim().regex(/^\+?[\d\s-]{9,20}$/, "Podaj numer telefonu, np. 600 100 200."),
  email: z.email("Podaj poprawny adres e-mail.").max(200),
  opposing: z.string().trim().max(200).optional(),
  note: z.string().trim().max(500, "Wiadomość może mieć najwyżej 500 znaków.").optional(),
  privacy: z.literal("on", "Potwierdź, że znasz Politykę prywatności."),
});

// Simple per-instance limit: 5 requests per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function submitBooking(_: SubmitState, form: FormData): Promise<SubmitState> {
  const data = Object.fromEntries(form);
  const done = (termin: string, rodzaj: string) => redirect(`/umow-konsultacje/wyslano?termin=${encodeURIComponent(termin)}&rodzaj=${rodzaj}`);

  // Honeypot: bots fill the hidden field. Pretend it worked.
  if (data.website) done(String(data.termin), String(data.rodzaj));

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return { error: "Zbyt wiele prób. Spróbuj ponownie za kilka minut lub zadzwoń do kancelarii." };

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Popraw zaznaczone pola.", fieldErrors };
  }
  const f = parsed.data;
  const type = (await db().consultationTypes()).find((t) => t.slug === f.rodzaj);
  if (!type) return { error: "Wybierz rodzaj konsultacji." };

  const start = new Date(f.termin);
  const free = await slotsFor(type);
  const slot = free.find((s) => s.start.getTime() === start.getTime());
  if (!slot) return { taken: true, error: "Ten termin został właśnie zajęty. Wybierz inny." };

  const token = newToken();
  const booking = {
    type_id: type.id,
    starts_at: slot.start.toISOString(),
    ends_at: slot.end.toISOString(),
    area: f.dziedzina || null,
    name: f.name,
    phone: f.phone,
    email: f.email,
    opposing_party: f.opposing || null,
    note: f.note || null,
    manage_token_hash: hashToken(token),
  };
  const result = await db().insertBooking(booking);
  if (result === "taken") return { taken: true, error: "Ten termin został właśnie zajęty. Wybierz inny." };

  await sendRequestEmails(booking, type, token);
  await sendAdwokatSms({ ...booking, id: result.id }, type);
  done(booking.starts_at, type.slug);
  return {};
}
