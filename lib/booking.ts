import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Booking, ConsultationType } from "@/lib/db/types";
import { sendEmail } from "@/lib/email";
import { formatSlot } from "@/lib/format";
import { site } from "@/lib/site";
import { freeSlots, type Slot } from "@/lib/slots";

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

/** Free slots for one consultation type, from now to the end of the booking window. */
export async function slotsFor(type: ConsultationType, now = new Date()): Promise<Slot[]> {
  const horizon = new Date(now.getTime() + 10 * 7 * 24 * 3600_000); // wider than any window; freeSlots trims it
  const a = await db().availability(now, horizon);
  return freeSlots({
    rules: a.rules,
    exceptions: a.exceptions,
    busy: a.busy,
    durationMin: type.duration_min,
    bufferMin: type.buffer_min,
    minNoticeHours: a.settings.min_notice_hours,
    maxWeeksAhead: a.settings.max_weeks_ahead,
    now,
  });
}

const signature = `${site.name}\n${site.street}, ${site.city} · tel. ${site.phone}`;

// E-mails carry only the date, time, type and place: never the note or the opposing party (tajemnica adwokacka).
export async function sendRequestEmails(b: Pick<Booking, "starts_at" | "email" | "name">, type: ConsultationType, token: string) {
  const when = formatSlot(new Date(b.starts_at));
  await sendEmail({
    to: b.email,
    subject: `Prośba o konsultację: ${when}`,
    text: [
      "Dzień dobry,",
      "",
      "otrzymaliśmy prośbę o konsultację.",
      `Rodzaj: ${type.name}`,
      `Termin: ${when}`,
      "",
      "Termin nie jest jeszcze potwierdzony. Adwokat potwierdzi go e-mailem, zwykle w ciągu jednego dnia roboczego.",
      "",
      `Sprawdzenie lub odwołanie prośby: ${site.url}/wizyta/${token}`,
      "",
      signature,
    ].join("\n"),
  });
  await sendEmail({
    to: process.env.ADWOKAT_EMAIL || site.email,
    subject: `Nowa prośba o konsultację: ${when}`,
    text: [`${b.name} prosi o konsultację.`, `Rodzaj: ${type.name}`, `Termin: ${when}`, "", `Potwierdź lub odrzuć: ${site.url}/admin/pulpit`].join("\n"),
  });
}

/** Clients may cancel online until 24 h before the consultation; later they phone. */
export function canCancelOnline(b: Pick<Booking, "status" | "starts_at">, now = new Date()): boolean {
  return (b.status === "pending" || b.status === "confirmed") && Date.parse(b.starts_at) - now.getTime() >= 24 * 3600_000;
}
