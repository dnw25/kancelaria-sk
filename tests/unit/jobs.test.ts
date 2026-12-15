import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking, BookingStatus, Store } from "@/lib/db/types";
import { applyRetention, expirePending, sendReminders } from "@/lib/jobs";

const sent = vi.hoisted(() => [] as { to: string; subject: string }[]);
vi.mock("@/lib/email", () => ({ sendEmail: async (e: { to: string; subject: string }) => void sent.push(e) }));

const NOW = new Date("2026-12-14T07:00:00Z");
const h = (hours: number) => new Date(NOW.getTime() + hours * 3600_000).toISOString();

let rows: Booking[];
const booking = (id: string, status: BookingStatus, starts_at: string, created_at: string, reminded_at: string | null = null): Booking => ({
  id, status, starts_at, ends_at: starts_at, created_at, reminded_at,
  type_id: 1, area: null, name: "Jan", phone: "600000000", email: `${id}@example.com`, opposing_party: null, note: null, internal_note: null, manage_token_hash: id,
});

// Only the methods the jobs use; filters match lib/db/memory.ts.
const store = {
  settings: async () => ({ min_notice_hours: 24, max_weeks_ahead: 8, pending_expiry_hours: 48 }),
  contact: async () => ({}),
  consultationTypes: async () => [{ id: 1, slug: "kancelaria", name: "W kancelarii, Łowicz", duration_min: 60, buffer_min: 15, mode: "office" }],
  listBookings: async ({ statuses, from, to }: { statuses?: BookingStatus[]; from?: Date; to?: Date }) =>
    rows.filter((b) => (!statuses || statuses.includes(b.status)) && (!from || Date.parse(b.starts_at) >= from.getTime()) && (!to || Date.parse(b.starts_at) < to.getTime())),
  setBookingStatus: async (id: string, status: BookingStatus) => void (rows.find((b) => b.id === id)!.status = status),
  updateBooking: async (id: string, patch: Partial<Booking>) => (Object.assign(rows.find((b) => b.id === id)!, patch), "ok" as const),
  deleteBooking: async (id: string) => void (rows = rows.filter((b) => b.id !== id)),
  audit: async () => {},
} as unknown as Store;

const status = (id: string) => rows.find((b) => b.id === id)?.status;

beforeEach(() => {
  sent.length = 0;
});

describe("expirePending", () => {
  it("expires only pending requests older than 48 h and e-mails those clients", async () => {
    rows = [
      booking("old", "pending", h(72), h(-49)),
      booking("edge", "pending", h(72), h(-48)),
      booking("fresh", "pending", h(72), h(-47)),
      booking("confirmed", "confirmed", h(72), h(-100)),
    ];
    expect(await expirePending(store, NOW)).toBe(2);
    expect([status("old"), status("edge"), status("fresh"), status("confirmed")]).toEqual(["expired", "expired", "pending", "confirmed"]);
    expect(sent.map((e) => e.to)).toEqual(["old@example.com", "edge@example.com"]);
  });
});

describe("sendReminders", () => {
  it("reminds confirmed bookings in the next 24 h once", async () => {
    rows = [
      booking("soon", "confirmed", h(3), h(-72)),
      booking("tomorrow-late", "confirmed", h(24), h(-72)),
      booking("past", "confirmed", h(-1), h(-72)),
      booking("pending", "pending", h(3), h(-1)),
      booking("done-already", "confirmed", h(5), h(-72), h(-24)),
    ];
    expect(await sendReminders(store, NOW)).toBe(1);
    expect(sent.map((e) => e.to)).toEqual(["soon@example.com"]);
    expect(rows.find((b) => b.id === "soon")?.reminded_at).toBe(NOW.toISOString());
    expect(await sendReminders(store, NOW)).toBe(0);
  });

  it("never puts the client's note or the opposing party in the e-mail", async () => {
    rows = [{ ...booking("secret", "confirmed", h(3), h(-72)), note: "rozwód", opposing_party: "Kowalski" }];
    await sendReminders(store, NOW);
    expect(JSON.stringify(sent)).not.toMatch(/rozwód|Kowalski/);
  });
});

describe("applyRetention", () => {
  it("deletes closed requests after 30 days and past consultations after 12 months", async () => {
    rows = [
      booking("declined-31d", "declined", h(-24 * 20), h(-24 * 31)),
      booking("expired-29d", "expired", h(-24 * 20), h(-24 * 29)),
      booking("cancelled-31d", "cancelled", h(24), h(-24 * 31)),
      booking("done-13m", "done", h(-24 * 396), h(-24 * 400)),
      booking("done-11m", "done", h(-24 * 335), h(-24 * 340)),
      booking("confirmed-13m", "confirmed", h(-24 * 396), h(-24 * 400)),
      booking("pending-old", "pending", h(-24 * 396), h(-24 * 400)),
    ];
    expect(await applyRetention(store, NOW)).toBe(4);
    expect(rows.map((b) => b.id).sort()).toEqual(["done-11m", "expired-29d", "pending-old"]);
  });
});
