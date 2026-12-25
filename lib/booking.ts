import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Booking, ConsultationType } from "@/lib/db/types";
import { sendEmail } from "@/lib/email";
import { sendSms } from "@/lib/sms";
import { formatDateShort, formatSlot, formatTime } from "@/lib/format";
import { defaultContact, getContact, type Contact } from "@/lib/contact";
import { site } from "@/lib/site";
import { freeSlots, type Slot } from "@/lib/slots";

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

/** Free slots for one consultation type, from now to the end of the booking window. The admin may pass a shorter notice. */
export async function slotsFor(type: ConsultationType, now = new Date(), minNoticeHours?: number): Promise<Slot[]> {
  const horizon = new Date(now.getTime() + 10 * 7 * 24 * 3600_000); // wider than any window; freeSlots trims it
  const a = await db().availability(now, horizon);
  return freeSlots({
    rules: a.rules,
    exceptions: a.exceptions,
    busy: a.busy,
    durationMin: type.duration_min,
    bufferMin: type.buffer_min,
    minNoticeHours: minNoticeHours ?? a.settings.min_notice_hours,
    maxWeeksAhead: a.settings.max_weeks_ahead,
    now,
  });
}

export const signature = (c: Contact) => `${site.name}\n${c.street}, ${c.city} · tel. ${c.phone}`;

// E-mails carry only the date, time, type and place: never the note or the opposing party (tajemnica adwokacka).
export async function sendRequestEmails(b: Pick<Booking, "starts_at" | "email" | "name">, type: ConsultationType, token: string) {
  const c = await getContact();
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
      signature(c),
    ].join("\n"),
  });
  await sendEmail({
    to: process.env.ADWOKAT_EMAIL || c.email,
    subject: `Nowa prośba o konsultację: ${when}`,
    text: [`${b.name} prosi o konsultację.`, `Rodzaj: ${type.name}`, `Termin: ${when}`, "", `Potwierdź lub odrzuć: ${site.url}/admin/pulpit`].join("\n"),
  });
}

/** One plain SMS part: SerwerSMS ECO+ refuses anything over 160 characters (error 3102). */
const SMS_MAX = 160;

/** Date, time, place and name, plus the panel link; the name is shortened so the text always fits one part. */
export function adwokatSmsText(b: Pick<Booking, "starts_at" | "name">, type: ConsultationType): string {
  const d = new Date(b.starts_at);
  const head = `Nowa prosba o konsultacje: ${formatDateShort(d).slice(0, 5)} ${formatTime(d)}, ${type.mode === "office" ? "w kancelarii" : "telefonicznie"}. `;
  const tail = `. Panel: ${site.url}/admin`;
  return head + b.name.slice(0, Math.max(0, SMS_MAX - head.length - tail.length)) + tail;
}

/** Short text to the adwokat about a new request. */
export async function sendAdwokatSms(b: Pick<Booking, "starts_at" | "name">, type: ConsultationType) {
  const to = process.env.ADWOKAT_PHONE;
  if (!to) return console.info("[SMS not sent: no ADWOKAT_PHONE]");
  // A failed text must not lose the booking: the e-mail has already gone out.
  await sendSms(to, adwokatSmsText(b, type)).catch((e) => console.error("SMS to adwokat failed:", e));
}

/** Confirmation for the client after the adwokat approves (or moves) the consultation: date, place, whom to call. */
export function clientSmsText(b: Pick<Booking, "starts_at">, type: ConsultationType, rescheduled = false, c: Contact = defaultContact): string {
  const d = new Date(b.starts_at);
  const where = type.mode === "office" ? `${c.street}, ${c.city}` : "telefonicznie, adwokat zadzwoni";
  return `${rescheduled ? "Nowy termin konsultacji" : "Potwierdzamy konsultacje"}: ${formatDateShort(d).slice(0, 5)} ${formatTime(d)}, ${where}. ${site.person}. W razie zmian prosimy o telefon: ${c.phone}`;
}

export async function sendClientSms(b: Pick<Booking, "starts_at" | "phone">, type: ConsultationType, rescheduled = false) {
  await sendSms(b.phone, clientSmsText(b, type, rescheduled, await getContact())).catch((e) => console.error("SMS to client failed:", e));
}

/** Clients may cancel online until 24 h before the consultation; later they phone. */
export function canCancelOnline(b: Pick<Booking, "status" | "starts_at">, now = new Date()): boolean {
  return (b.status === "pending" || b.status === "confirmed") && Date.parse(b.starts_at) - now.getTime() >= 24 * 3600_000;
}

const icsDate = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`);

/** A one-event calendar file for a confirmed consultation. */
export function bookingIcs(b: Pick<Booking, "id" | "starts_at" | "ends_at">, type: ConsultationType, c: Contact): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kancelaria Adwokacka Adwokat Kamil Skorski//PL",
    "BEGIN:VEVENT",
    `UID:${b.id}@kancelaria`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(new Date(b.starts_at).toISOString())}`,
    `DTEND:${icsDate(new Date(b.ends_at).toISOString())}`,
    `SUMMARY:${icsText(`Konsultacja: ${site.person}`)}`,
    `LOCATION:${icsText(type.mode === "office" ? `${c.street}, ${c.city}` : "Telefonicznie")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export const place = (type: ConsultationType, c: Contact) =>
  type.mode === "office" ? `Miejsce: ${c.street}, ${c.city}` : "Adwokat zadzwoni na podany numer o ustalonej godzinie.";

export async function sendConfirmedEmail(b: Booking, type: ConsultationType, rescheduled = false) {
  const c = await getContact();
  const when = formatSlot(new Date(b.starts_at));
  await sendEmail({
    to: b.email,
    subject: rescheduled ? `Nowy termin konsultacji: ${when}` : `Potwierdzenie konsultacji: ${when}`,
    text: [
      "Dzień dobry,",
      "",
      rescheduled ? "termin konsultacji został zmieniony." : "potwierdzamy termin konsultacji.",
      `Rodzaj: ${type.name}`,
      `Termin: ${when}`,
      place(type, c),
      "",
      "Konsultacja jest płatna. Koszt ustalany jest indywidualnie.",
      "W razie potrzeby wizytę można odwołać najpóźniej 24 godziny wcześniej, telefonicznie lub przez link z pierwszej wiadomości.",
      "",
      signature(c),
    ].join("\n"),
    attachments: [{ filename: "konsultacja.ics", content: bookingIcs(b, type, c) }],
  });
}

export async function sendDeclinedEmail(b: Booking) {
  const c = await getContact();
  const when = formatSlot(new Date(b.starts_at));
  await sendEmail({
    to: b.email,
    subject: `Konsultacja ${when}`,
    text: [
      "Dzień dobry,",
      "",
      `niestety nie możemy przyjąć prośby o konsultację w terminie ${when}.`,
      `W razie pytań prosimy o kontakt telefoniczny: ${c.phone}.`,
      "",
      signature(c),
    ].join("\n"),
  });
}

/** A client may have at most 3 unanswered requests, matched by e-mail or phone (last 9 digits, so +48 makes no difference). */
export function tooManyOpen(pending: Pick<Booking, "email" | "phone">[], email: string, phone: string): boolean {
  const mail = (s: string) => s.trim().toLowerCase();
  const tel = (s: string) => s.replace(/\D/g, "").slice(-9);
  return pending.filter((b) => mail(b.email) === mail(email) || tel(b.phone) === tel(phone)).length >= 3;
}

/** The current time, for server components (keeps React's purity lint satisfied; these render once per request). */
export const serverNow = () => new Date();
