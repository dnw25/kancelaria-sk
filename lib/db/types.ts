import type { Busy, Exception, Rule } from "@/lib/slots";

export type ConsultationType = { id: number; slug: string; name: string; duration_min: number; buffer_min: number; mode: "office" | "phone" };
/** Contact details shown on the site; empty fields fall back to the defaults in lib/site.ts. */
export type Contact = { street: string; city: string; phone: string; email: string; hours: string };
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
export type Booking = NewBooking & { id: string; status: BookingStatus; internal_note: string | null; created_at: string; reminded_at: string | null };
export type BookingPatch = Partial<Pick<Booking, "status" | "internal_note" | "starts_at" | "ends_at" | "reminded_at">>;

export type StoredException = Exception & { id: number; note: string | null };
export type Availability = { rules: Rule[]; exceptions: Exception[]; busy: Busy[]; settings: Settings };

export type PostType = "aktualnosc" | "notatka";
export type PostStatus = "draft" | "scheduled" | "published";
export type Post = {
  id: string;
  type: PostType;
  area: string | null;
  title: string;
  slug: string;
  excerpt: string;
  body_json: object;
  legal_state_date: string | null;
  /** Public URL of the post's photo, or null. */
  image_url: string | null;
  status: PostStatus;
  published_at: string | null;
  updated_at: string;
};
export type PostInput = Omit<Post, "id" | "updated_at"> & { id?: string };
export type PostQuery = { type?: PostType; area?: string; limit?: number; offset?: number };

export interface Store {
  consultationTypes(): Promise<ConsultationType[]>;
  availability(from: Date, to: Date): Promise<Availability>;
  /** Returns "taken" when an active booking already overlaps the slot. */
  insertBooking(b: NewBooking): Promise<{ id: string } | "taken">;
  bookingByTokenHash(hash: string): Promise<Booking | null>;
  setBookingStatus(id: string, status: BookingStatus): Promise<void>;

  // Login limits
  /** Counts a login attempt before it is checked. False when the key already has `max` failures (locked for 30 minutes). */
  loginAttempt(key: string, max: number): Promise<boolean>;
  /** The attempt was right: takes its count back. */
  loginAttemptOk(key: string): Promise<void>;
  /** A complete login: forgets earlier failures. */
  clearLoginAttempts(key: string): Promise<void>;

  // Admin
  listBookings(q: { statuses?: BookingStatus[]; from?: Date; to?: Date }): Promise<Booking[]>;
  bookingById(id: string): Promise<Booking | null>;
  updateBooking(id: string, patch: BookingPatch): Promise<"ok" | "taken">;
  deleteBooking(id: string): Promise<void>;
  /** actor null = a scheduled job. */
  audit(actor: string | null, action: string, entity: string, entityId: string): Promise<void>;
  rules(): Promise<Rule[]>;
  setRules(rules: Rule[]): Promise<void>;
  exceptions(fromDate: string, toDate: string): Promise<StoredException[]>;
  addException(x: Omit<StoredException, "id">): Promise<void>;
  deleteException(id: number): Promise<void>;
  settings(): Promise<Settings>;
  updateSettings(s: Settings): Promise<void>;
  contact(): Promise<Partial<Contact>>;
  updateContact(c: Contact): Promise<void>;

  // Posts
  publishedPosts(q: PostQuery): Promise<{ posts: Post[]; total: number }>;
  allPosts(): Promise<Post[]>;
  postById(id: string): Promise<Post | null>;
  publishedPostBySlug(slug: string): Promise<Post | null>;
  savePost(p: PostInput): Promise<{ id: string } | "slug-taken">;
  /** Stores a post photo and returns its public URL. */
  uploadImage(file: File): Promise<string>;
  deletePost(id: string): Promise<void>;
}
