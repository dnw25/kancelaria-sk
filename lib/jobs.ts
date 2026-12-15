import type { Booking, Store } from "@/lib/db/types";
import { sendEmail } from "@/lib/email";
import { formatSlot } from "@/lib/format";
import { site } from "@/lib/site";
import { place, signature } from "@/lib/booking";
import { withDefaults } from "@/lib/contact";

const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Pending requests not confirmed in time: release the slot and tell the client. */
export async function expirePending(store: Store, now: Date): Promise<number> {
  const { pending_expiry_hours } = await store.settings();
  const cutoff = now.getTime() - pending_expiry_hours * HOUR;
  const stale = (await store.listBookings({ statuses: ["pending"] })).filter((b) => Date.parse(b.created_at) <= cutoff);
  const c = withDefaults(await store.contact());
  for (const b of stale) {
    await store.setBookingStatus(b.id, "expired");
    const when = formatSlot(new Date(b.starts_at));
    await sendEmail({
      to: b.email,
      subject: `Konsultacja ${when}`,
      text: [
        "Dzień dobry,",
        "",
        `prośba o konsultację w terminie ${when} nie została potwierdzona w ciągu ${pending_expiry_hours} godzin i wygasła. Termin jest ponownie wolny.`,
        `Można wybrać nowy termin na stronie ${site.url}/umow-konsultacje lub zadzwonić: ${c.phone}.`,
        "",
        signature(c),
      ].join("\n"),
    });
  }
  return stale.length;
}

/** Reminders for confirmed consultations in the next 24 h. Each booking is reminded once. */
export async function sendReminders(store: Store, now: Date): Promise<number> {
  const due = (await store.listBookings({ statuses: ["confirmed"], from: now, to: new Date(now.getTime() + DAY) })).filter((b) => !b.reminded_at);
  const types = await store.consultationTypes();
  const c = withDefaults(await store.contact());
  for (const b of due) {
    const type = types.find((t) => t.id === b.type_id);
    if (!type) continue;
    const when = formatSlot(new Date(b.starts_at));
    await sendEmail({
      to: b.email,
      subject: `Przypomnienie: konsultacja ${when}`,
      text: [
        "Dzień dobry,",
        "",
        "przypominamy o konsultacji.",
        `Rodzaj: ${type.name}`,
        `Termin: ${when}`,
        place(type, c),
        "",
        `Jeśli nie może Pan lub Pani przyjść, prosimy o telefon: ${c.phone}.`,
        "",
        signature(c),
      ].join("\n"),
    });
    await store.updateBooking(b.id, { reminded_at: now.toISOString() });
  }
  return due.length;
}

/**
 * RODO retention (design spec §11.1): requests that were declined, expired or cancelled go after 30 days;
 * consultations that took place go after 12 months (client files live in the case management, not here).
 */
export async function applyRetention(store: Store, now: Date): Promise<number> {
  const old = (b: Booking, field: "created_at" | "starts_at", ms: number) => Date.parse(b[field]) < now.getTime() - ms;
  const gone = [
    ...(await store.listBookings({ statuses: ["declined", "expired", "cancelled"] })).filter((b) => old(b, "created_at", 30 * DAY)),
    ...(await store.listBookings({ statuses: ["confirmed", "done", "no_show"] })).filter((b) => old(b, "starts_at", 365 * DAY)),
  ];
  for (const b of gone) {
    await store.deleteBooking(b.id);
    await store.audit(null, "retention-delete", "booking", b.id);
  }
  return gone.length;
}
