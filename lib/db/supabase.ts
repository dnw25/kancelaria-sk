import { createClient } from "@supabase/supabase-js";
import type { Availability, Booking, ConsultationType, Store } from "./types";

/** Server-only store using the service role. Never import from a client component. */
export function supabaseStore(): Store {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const check = <T>({ data, error }: { data: T; error: unknown }) => {
    if (error) throw error;
    return data;
  };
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
  };
}
