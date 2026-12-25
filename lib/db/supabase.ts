import { createClient } from "@supabase/supabase-js";
import type { Rule } from "@/lib/slots";
import type { Availability, Booking, ConsultationType, Contact, Post, Settings, Store, StoredException } from "./types";

/** Server-only store using the service role. Admin callers must check requireAdmin() first. */
export function supabaseStore(): Store {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const check = <T>({ data, error }: { data: T; error: unknown }) => {
    if (error) throw error;
    return data;
  };
  const publicPosts = () =>
    sb.from("posts").select("*", { count: "exact" }).in("status", ["published", "scheduled"]).lte("published_at", new Date().toISOString());
  return {
    async consultationTypes() {
      return check(await sb.from("consultation_types").select("id, slug, name, duration_min, buffer_min, mode").eq("active", true).order("id")) as ConsultationType[];
    },
    async availability(from, to) {
      return check(await sb.rpc("availability_snapshot", { from_ts: from.toISOString(), to_ts: to.toISOString() })) as Availability;
    },
    async insertBooking(b) {
      const { data, error } = await sb.from("bookings").insert(b).select("id").single();
      if (error?.code === "23P01") return "taken"; // exclusion_violation: bookings_no_overlap
      if (error) throw error;
      return { id: data.id };
    },
    async bookingByTokenHash(hash) {
      return check(await sb.from("bookings").select("*").eq("manage_token_hash", hash).maybeSingle()) as Booking | null;
    },
    async setBookingStatus(id, status) {
      check(await sb.from("bookings").update({ status }).eq("id", id));
    },
    async loginAttempt(key, max) {
      return check(await sb.rpc("login_attempt", { k: key, max_failures: max })) as boolean;
    },
    async loginAttemptOk(key) {
      check(await sb.rpc("login_attempt_ok", { k: key }));
    },
    async clearLoginAttempts(key) {
      check(await sb.from("login_attempts").delete().eq("key", key));
    },
    async listBookings({ statuses, from, to }) {
      let q = sb.from("bookings").select("*").order("starts_at");
      if (statuses) q = q.in("status", statuses);
      if (from) q = q.gte("starts_at", from.toISOString());
      if (to) q = q.lt("starts_at", to.toISOString());
      return check(await q) as Booking[];
    },
    async bookingById(id) {
      return check(await sb.from("bookings").select("*").eq("id", id).maybeSingle()) as Booking | null;
    },
    async updateBooking(id, patch) {
      const { error } = await sb.from("bookings").update(patch).eq("id", id);
      if (error?.code === "23P01") return "taken";
      if (error) throw error;
      return "ok";
    },
    async deleteBooking(id) {
      check(await sb.from("bookings").delete().eq("id", id));
    },
    async audit(actor, action, entity, entity_id) {
      check(await sb.from("audit_log").insert({ actor, action, entity, entity_id }));
    },
    async rules() {
      return check(await sb.from("availability_rules").select("weekday, start_time, end_time").order("weekday").order("start_time")) as Rule[];
    },
    async setRules(rules) {
      check(await sb.from("availability_rules").delete().gte("id", 0));
      if (rules.length) check(await sb.from("availability_rules").insert(rules));
    },
    async exceptions(fromDate, toDate) {
      return check(await sb.from("availability_exceptions").select("*").gte("date", fromDate).lte("date", toDate).order("date")) as StoredException[];
    },
    async addException(x) {
      check(await sb.from("availability_exceptions").insert(x));
    },
    async deleteException(id) {
      check(await sb.from("availability_exceptions").delete().eq("id", id));
    },
    async settings() {
      return check(await sb.from("settings").select("min_notice_hours, max_weeks_ahead, pending_expiry_hours").single()) as Settings;
    },
    async updateSettings(s) {
      check(await sb.from("settings").update(s).eq("id", true));
    },
    async contact() {
      const row = check(await sb.from("settings").select("street, city, phone, email, hours").single()) as Record<string, string | null>;
      return Object.fromEntries(Object.entries(row).filter(([, v]) => v)) as Partial<Contact>;
    },
    async updateContact(c) {
      check(await sb.from("settings").update(c).eq("id", true));
    },
    async publishedPosts({ type, area, limit = 10, offset = 0 }) {
      let q = publicPosts();
      if (type) q = q.eq("type", type);
      if (area) q = q.eq("area", area);
      const { data, error, count } = await q.order("published_at", { ascending: false }).range(offset, offset + limit - 1);
      if (error) throw error;
      return { posts: data as Post[], total: count ?? 0 };
    },
    async allPosts() {
      return check(await sb.from("posts").select("*").order("updated_at", { ascending: false })) as Post[];
    },
    async postById(id) {
      return check(await sb.from("posts").select("*").eq("id", id).maybeSingle()) as Post | null;
    },
    async publishedPostBySlug(slug) {
      return check(await publicPosts().eq("slug", slug).maybeSingle()) as Post | null;
    },
    async savePost({ id, ...rest }) {
      const row = { ...rest, updated_at: new Date().toISOString() };
      const { data, error } = id
        ? await sb.from("posts").update(row).eq("id", id).select("id").single()
        : await sb.from("posts").insert(row).select("id").single();
      if (error?.code === "23505") return "slug-taken";
      if (error) throw error;
      return { id: data.id };
    },
    async deletePost(id) {
      check(await sb.from("posts").delete().eq("id", id));
    },
    async uploadImage(file) {
      const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
      const bucket = sb.storage.from("post-images");
      const { error } = await bucket.upload(path, await file.arrayBuffer(), { contentType: file.type });
      if (error) throw error;
      return bucket.getPublicUrl(path).data.publicUrl;
    },
  };
}
