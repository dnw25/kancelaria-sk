import type { Busy, Exception, Rule } from "@/lib/slots";

export type ConsultationType = { id: number; slug: string; name: string; duration_min: number; buffer_min: number; mode: "office" | "phone" };
export type Settings = { min_notice_hours: number; max_weeks_ahead: number; pending_expiry_hours: number };
export type BookingStatus = "pending" | "confirmed" | "declined" | "cancelled" | "expired" | "done" | "no_show";

export type NewBooking = {
  type_id: number;
  starts_at: string;
  ends_at: string;
  area: string | null;
  name: string;
  phone: string;
  email: string;
  opposing_party: string | null;
  note: string | null;
  manage_token_hash: string;
};

export type Booking = NewBooking & { id: string; status: BookingStatus; internal_note: string | null; created_at: string };

export type Availability = { rules: Rule[]; exceptions: Exception[]; busy: Busy[]; settings: Settings };

export interface Store {
  consultationTypes(): Promise<ConsultationType[]>;
  availability(from: Date, to: Date): Promise<Availability>;
  /** Returns "taken" when an active booking already overlaps the slot. */
  insertBooking(b: NewBooking): Promise<{ id: string } | "taken">;
  bookingByTokenHash(hash: string): Promise<Booking | null>;
  setBookingStatus(id: string, status: BookingStatus): Promise<void>;
}
