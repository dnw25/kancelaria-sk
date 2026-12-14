import type { Availability, Booking, ConsultationType, Store } from "./types";

// In-memory stand-in for local development and e2e tests before Supabase is set up.
// Mirrors the seed and the no-overlap rule from supabase/migrations.

type Mem = { bookings: Booking[] };
const g = globalThis as unknown as { __kancelariaMem?: Mem };
const mem = (g.__kancelariaMem ??= { bookings: [] });

const types: ConsultationType[] = [
  { id: 1, slug: "kancelaria", name: "W kancelarii, Łowicz", duration_min: 60, buffer_min: 15, mode: "office" },
  { id: 2, slug: "telefon", name: "Telefonicznie", duration_min: 30, buffer_min: 15, mode: "phone" },
];
const active = (b: Booking) => b.status === "pending" || b.status === "confirmed";

export function memoryStore(): Store {
  return {
    async consultationTypes() {
      return types;
    },
    async availability(from, to): Promise<Availability> {
      return {
        rules: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start_time: "09:30", end_time: "18:00" })),
        exceptions: [],
        busy: mem.bookings
          .filter((b) => active(b) && Date.parse(b.starts_at) < to.getTime() && Date.parse(b.ends_at) > from.getTime())
          .map(({ starts_at, ends_at }) => ({ starts_at, ends_at })),
        settings: { min_notice_hours: 24, max_weeks_ahead: 8, pending_expiry_hours: 48 },
      };
    },
    async insertBooking(nb) {
      const s = Date.parse(nb.starts_at), e = Date.parse(nb.ends_at);
      if (mem.bookings.some((b) => active(b) && s < Date.parse(b.ends_at) && e > Date.parse(b.starts_at))) return "taken";
      const b: Booking = { ...nb, id: crypto.randomUUID(), status: "pending", internal_note: null, created_at: new Date().toISOString() };
      mem.bookings.push(b);
      return { id: b.id };
    },
    async bookingByTokenHash(hash) {
      return mem.bookings.find((b) => b.manage_token_hash === hash) ?? null;
    },
    async setBookingStatus(id, status) {
      const b = mem.bookings.find((x) => x.id === id);
      if (b) b.status = status;
    },
  };
}
