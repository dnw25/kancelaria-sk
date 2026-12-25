import type { Rule } from "@/lib/slots";
import type { Booking, ConsultationType, Contact, Post, Settings, Store, StoredException } from "./types";

// In-memory stand-in for local development and e2e tests before Supabase is set up.
// Mirrors the seed and the rules in supabase/migrations (no overlapping active bookings, unique post slugs).

type Mem = { bookings: Booking[]; rules: Rule[]; exceptions: StoredException[]; settings: Settings; contact: Partial<Contact>; posts: Post[]; nextId: number; logins: Map<string, { failures: number; at: number }> };
const g = globalThis as unknown as { __kancelariaMem?: Mem };
const mem = (g.__kancelariaMem ??= {
  bookings: [],
  rules: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start_time: "09:30", end_time: "18:00" })),
  exceptions: [],
  settings: { min_notice_hours: 24, max_weeks_ahead: 8, pending_expiry_hours: 48 },
  contact: {},
  posts: [],
  nextId: 1,
  logins: new Map<string, { failures: number; at: number }>(),
});

const types: ConsultationType[] = [
  { id: 1, slug: "kancelaria", name: "W kancelarii, Łowicz", duration_min: 60, buffer_min: 15, mode: "office" },
  { id: 2, slug: "telefon", name: "Telefonicznie", duration_min: 30, buffer_min: 15, mode: "phone" },
];
const active = (b: Pick<Booking, "status">) => b.status === "pending" || b.status === "confirmed";
const overlaps = (s: number, e: number, b: Booking) => s < Date.parse(b.ends_at) && e > Date.parse(b.starts_at);
const isPublic = (p: Post) => p.status !== "draft" && p.published_at !== null && Date.parse(p.published_at) <= Date.now();
const byDateDesc = (a: Post, b: Post) => (b.published_at ?? b.updated_at).localeCompare(a.published_at ?? a.updated_at);

export function memoryStore(): Store {
  return {
    async consultationTypes() {
      return types;
    },
    async availability(from, to) {
      return {
        rules: mem.rules,
        exceptions: mem.exceptions,
        busy: mem.bookings.filter((b) => active(b) && overlaps(from.getTime(), to.getTime(), b)).map(({ starts_at, ends_at }) => ({ starts_at, ends_at })),
        settings: mem.settings,
      };
    },
    async insertBooking(nb) {
      const s = Date.parse(nb.starts_at), e = Date.parse(nb.ends_at);
      if (mem.bookings.some((b) => active(b) && overlaps(s, e, b))) return "taken";
      const b: Booking = { ...nb, id: crypto.randomUUID(), status: "pending", internal_note: null, created_at: new Date().toISOString(), reminded_at: null };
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
    async loginAttempt(key, max) {
      const old = mem.logins.get(key);
      const failures = old && old.at > Date.now() - 30 * 60_000 ? old.failures : 0;
      if (failures >= max) return false;
      mem.logins.set(key, { failures: failures + 1, at: Date.now() });
      return true;
    },
    async loginAttemptOk(key) {
      const a = mem.logins.get(key);
      if (a) a.failures--;
    },
    async clearLoginAttempts(key) {
      mem.logins.delete(key);
    },
    async listBookings({ statuses, from, to }) {
      return mem.bookings
        .filter((b) => (!statuses || statuses.includes(b.status)) && (!from || Date.parse(b.starts_at) >= from.getTime()) && (!to || Date.parse(b.starts_at) < to.getTime()))
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    },
    async bookingById(id) {
      return mem.bookings.find((b) => b.id === id) ?? null;
    },
    async updateBooking(id, patch) {
      const b = mem.bookings.find((x) => x.id === id);
      if (!b) return "ok";
      const next = { ...b, ...patch };
      const s = Date.parse(next.starts_at), e = Date.parse(next.ends_at);
      if (active(next) && mem.bookings.some((o) => o.id !== id && active(o) && overlaps(s, e, o))) return "taken";
      Object.assign(b, patch);
      return "ok";
    },
    async deleteBooking(id) {
      mem.bookings = mem.bookings.filter((b) => b.id !== id);
    },
    async audit() {},
    async rules() {
      return mem.rules;
    },
    async setRules(rules) {
      mem.rules = rules;
    },
    async exceptions(fromDate, toDate) {
      return mem.exceptions.filter((x) => x.date >= fromDate && x.date <= toDate);
    },
    async addException(x) {
      mem.exceptions.push({ ...x, id: mem.nextId++ });
    },
    async deleteException(id) {
      mem.exceptions = mem.exceptions.filter((x) => x.id !== id);
    },
    async settings() {
      return mem.settings;
    },
    async updateSettings(s) {
      mem.settings = s;
    },
    async contact() {
      return mem.contact;
    },
    async updateContact(c) {
      mem.contact = c;
    },
    async publishedPosts({ type, area, limit = 10, offset = 0 }) {
      const all = mem.posts.filter((p) => isPublic(p) && (!type || p.type === type) && (!area || p.area === area)).sort(byDateDesc);
      return { posts: all.slice(offset, offset + limit), total: all.length };
    },
    async allPosts() {
      return [...mem.posts].sort(byDateDesc);
    },
    async postById(id) {
      return mem.posts.find((p) => p.id === id) ?? null;
    },
    async publishedPostBySlug(slug) {
      return mem.posts.find((p) => p.slug === slug && isPublic(p)) ?? null;
    },
    async savePost(input) {
      if (mem.posts.some((p) => p.slug === input.slug && p.id !== input.id)) return "slug-taken";
      const updated_at = new Date().toISOString();
      const existing = input.id && mem.posts.find((p) => p.id === input.id);
      if (existing) {
        Object.assign(existing, input, { updated_at });
        return { id: existing.id };
      }
      const post: Post = { ...input, id: crypto.randomUUID(), updated_at };
      mem.posts.push(post);
      return { id: post.id };
    },
    async deletePost(id) {
      mem.posts = mem.posts.filter((p) => p.id !== id);
    },
    // Tests only: the photo travels inline as a data URL.
    async uploadImage(file) {
      return `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
    },
  };
}
