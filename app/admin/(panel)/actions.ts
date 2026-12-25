"use server";

import { refresh as rerender, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { sendClientSms, sendConfirmedEmail, sendDeclinedEmail, slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import type { BookingStatus, PostStatus } from "@/lib/db/types";
import { linkHref, slugify } from "@/lib/editor";
import { fetchLinkPreview, siteName } from "@/lib/link-preview";
import { polishHolidays, warsawDate, warsawToUtc } from "@/lib/slots";

// Every action checks the admin session first: Server Actions are reachable by direct POST.

async function load(id: string) {
  const b = await db().bookingById(id);
  if (!b) throw new Error("Nie znaleziono rezerwacji.");
  const type = (await db().consultationTypes()).find((t) => t.id === b.type_id)!;
  return { b, type };
}

function refresh() {
  rerender();
}

export async function confirmBooking(form: FormData) {
  const admin = await requireAdmin();
  const { b, type } = await load(String(form.get("id")));
  if (b.status !== "pending") return;
  await db().updateBooking(b.id, { status: "confirmed" });
  await db().audit(admin.id, "confirm", "booking", b.id);
  await sendConfirmedEmail({ ...b, status: "confirmed" }, type);
  await sendClientSms(b, type);
  refresh();
}

export async function declineBooking(form: FormData) {
  const admin = await requireAdmin();
  const { b } = await load(String(form.get("id")));
  if (b.status !== "pending" && b.status !== "confirmed") return;
  await db().updateBooking(b.id, { status: "declined" });
  await db().audit(admin.id, "decline", "booking", b.id);
  await sendDeclinedEmail(b);
  refresh();
}

export async function markBooking(form: FormData) {
  const admin = await requireAdmin();
  const status = String(form.get("status")) as BookingStatus;
  if (status !== "done" && status !== "no_show") return;
  const { b } = await load(String(form.get("id")));
  await db().updateBooking(b.id, { status });
  await db().audit(admin.id, status, "booking", b.id);
  refresh();
}

export async function saveInternalNote(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  await db().updateBooking(id, { internal_note: String(form.get("internal_note") ?? "").slice(0, 2000) || null });
  await db().audit(admin.id, "note", "booking", id);
  refresh();
}

export async function rescheduleBooking(_: string | undefined, form: FormData): Promise<string | undefined> {
  const admin = await requireAdmin();
  const { b, type } = await load(String(form.get("id")));
  const start = new Date(String(form.get("starts_at")));
  const slot = (await slotsFor(type, new Date(), 0)).find((s) => s.start.getTime() === start.getTime());
  if (!slot) return "Ten termin nie jest już wolny.";
  const patch = { starts_at: slot.start.toISOString(), ends_at: slot.end.toISOString(), status: "confirmed" as const, reminded_at: null };
  if ((await db().updateBooking(b.id, patch)) === "taken") return "Ten termin nie jest już wolny.";
  await db().audit(admin.id, "reschedule", "booking", b.id);
  await sendConfirmedEmail({ ...b, ...patch }, type, true);
  await sendClientSms({ ...b, ...patch }, type, true);
  refresh();
  return "Termin zmieniony. Klient dostał e-mail i SMS.";
}

// Availability

const TIME = /^([01]?\d|2[0-3]):[0-5]\d$/;

/** "9:30-13:00, 14:00-18:00" -> ranges; null when the text is not valid. */
function parseRanges(text: string): { start_time: string; end_time: string }[] | null {
  const parts = text.split(",").map((p) => p.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const [s, e] = p.split(/\s*[-–]\s*/);
    if (!TIME.test(s ?? "") || !TIME.test(e ?? "") || s.padStart(5, "0") >= e.padStart(5, "0")) return null;
    out.push({ start_time: s.padStart(5, "0"), end_time: e.padStart(5, "0") });
  }
  return out;
}

/** One day from a schedule form: [] when the day is off, null when a time is missing or the order is wrong. */
function dayHours(form: FormData, key: string): { start_time: string; end_time: string }[] | null {
  if (!form.get(`on-${key}`)) return [];
  const starts = form.getAll(`start-${key}`).map(String);
  const ends = form.getAll(`end-${key}`).map(String);
  return parseRanges(starts.map((st, i) => `${st}-${ends[i] ?? ""}`).join(","));
}

const same = (a: { start_time: string; end_time: string }[], b: { start_time: string; end_time: string }[]) =>
  JSON.stringify(a.map((r) => [r.start_time.slice(0, 5), r.end_time.slice(0, 5)]).sort()) ===
  JSON.stringify(b.map((r) => [r.start_time.slice(0, 5), r.end_time.slice(0, 5)]).sort());

export async function saveWeekly(_: string | undefined, form: FormData): Promise<string> {
  await requireAdmin();
  const rules = [];
  for (const weekday of [1, 2, 3, 4, 5, 6, 0]) {
    const ranges = dayHours(form, String(weekday));
    if (!ranges) return "Sprawdź godziny: koniec musi być później niż początek.";
    rules.push(...ranges.map((r) => ({ weekday, ...r })));
  }
  await db().setRules(rules);
  refresh();
  return "Zapisano stały grafik.";
}

/** Hours for the seven days of one week. A day that matches the standing schedule keeps no override. */
export async function saveWeek(_: string | undefined, form: FormData): Promise<string> {
  await requireAdmin();
  const monday = String(form.get("week"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(monday)) return "Nieprawidłowy tydzień.";
  const dates = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(`${monday}T12:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10));
  const year = (d: string) => Number(d.slice(0, 4));
  const holidays = new Set([...polishHolidays(year(dates[0])), ...polishHolidays(year(dates[6]))]);
  const [rules, existing] = await Promise.all([db().rules(), db().exceptions(dates[0], dates[6])]);

  const wanted = new Map<string, { start_time: string; end_time: string }[]>();
  for (const date of dates) {
    const ranges = dayHours(form, date);
    if (!ranges) return "Sprawdź godziny: koniec musi być później niż początek.";
    wanted.set(date, ranges);
  }
  for (const date of dates) {
    const ranges = wanted.get(date)!;
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const standard = holidays.has(date) ? [] : rules.filter((r) => r.weekday === weekday);
    const mine = existing.filter((x) => x.date === date && (x.kind === "hours" || (x.kind === "block" && !x.start_time)));
    const dayOff = mine.find((x) => x.kind === "block");
    // Leave a day alone when nothing changed, so a note on a day off stays.
    if (ranges.length === 0 && dayOff && !mine.some((x) => x.kind === "hours")) continue;
    for (const x of mine) await db().deleteException(x.id);
    if (same(ranges, standard)) continue;
    if (ranges.length === 0) await db().addException({ date, start_time: null, end_time: null, kind: "block", note: null });
    else for (const r of ranges) await db().addException({ date, ...r, kind: "hours", note: null });
  }
  refresh();
  return "Zapisano tydzień.";
}

export type ExceptionState = { message?: string; error?: string; warn?: string };

export async function addException(_: ExceptionState, form: FormData): Promise<ExceptionState> {
  await requireAdmin();
  const from = String(form.get("from"));
  const to = String(form.get("to") || from);
  const kind = String(form.get("kind")); // block-day | block-hours | extra
  const note = String(form.get("note") ?? "").trim() || null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return { error: "Wybierz poprawne daty." };
  let times: { start_time: string | null; end_time: string | null } = { start_time: null, end_time: null };
  if (kind !== "block-day") {
    const r = parseRanges(`${form.get("start")}-${form.get("end")}`);
    if (!r?.length) return { error: "Podaj godziny, np. od 10:00 do 13:00." };
    times = r[0];
  }

  if (kind !== "extra" && !form.get("confirmed")) {
    const confirmed = (await db().listBookings({ statuses: ["confirmed", "pending"] })).filter((b) => {
      const d = warsawDate(new Date(b.starts_at));
      return d >= from && d <= to;
    });
    if (confirmed.length) {
      return { warn: `W tym okresie są wizyty (${confirmed.length}). Blokada nie odwołuje ich automatycznie: zmień ich termin lub odrzuć je w Rezerwacjach. Zaznacz „Rozumiem” i zapisz ponownie.` };
    }
  }

  for (let d = from; d <= to; d = new Date(Date.parse(`${d}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10)) {
    await db().addException({ date: d, ...times, kind: kind === "extra" ? "extra" : "block", note });
  }
  refresh();
  return { message: "Zapisano." };
}

export async function deleteException(form: FormData) {
  await requireAdmin();
  await db().deleteException(Number(form.get("id")));
  refresh();
}

export async function saveWindow(_: string | undefined, form: FormData): Promise<string> {
  await requireAdmin();
  const min = Number(form.get("min_notice_hours"));
  const weeks = Number(form.get("max_weeks_ahead"));
  if (!(min >= 0 && min <= 336 && weeks >= 1 && weeks <= 52)) return "Podaj poprawne wartości.";
  const s = await db().settings();
  await db().updateSettings({ ...s, min_notice_hours: min, max_weeks_ahead: weeks });
  refresh();
  return "Zapisano.";
}

// Contact details shown on the site and in messages.
export async function saveContact(_: string | undefined, form: FormData): Promise<string> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim().slice(0, 200);
  const c = { street: get("street"), city: get("city"), phone: get("phone"), email: get("email"), hours: get("hours") };
  if (Object.values(c).some((v) => !v)) return "Uzupełnij wszystkie pola.";
  if (!/^\S+@\S+\.\S+$/.test(c.email)) return "Podaj poprawny adres e-mail.";
  await db().updateContact(c);
  updateTag("contact");
  refresh();
  return "Zapisano.";
}

// RODO: find and delete one person's bookings.
export async function deletePersonData(form: FormData) {
  const admin = await requireAdmin();
  const email = String(form.get("email")).trim().toLowerCase();
  const all = await db().listBookings({});
  for (const b of all.filter((x) => x.email.toLowerCase() === email)) {
    await db().deleteBooking(b.id);
    await db().audit(admin.id, "rodo-delete", "booking", b.id);
  }
  refresh();
  redirect(`/admin/ustawienia?usunieto=${encodeURIComponent(email)}`);
}

// Posts

export type LinkCardState = { error: string } | { card: { href: string; site: string; title: string; image: string | null } };

/** Reads the linked page and keeps a copy of its picture. A title typed by the author wins over the page's own. */
export async function linkCardAction(typedUrl: string, typedTitle: string): Promise<LinkCardState> {
  await requireAdmin();
  const href = linkHref(String(typedUrl));
  if (!href || !/^https?:/i.test(href)) return { error: "Sprawdź adres linku, np. https://www.gov.pl" };
  const own = String(typedTitle).trim();
  try {
    const { site, title, image } = await fetchLinkPreview(href);
    if (!own && !title) return { error: "Ta strona nie podaje tytułu. Wpisz go w polu „Wyświetlany tekst” i spróbuj ponownie." };
    return { card: { href, site, title: own || title, image: image && (await db().uploadImage(image)) } };
  } catch (e) {
    console.error("Link preview:", e);
    if (own) return { card: { href, site: siteName(href), title: own, image: null } };
    return { error: "Nie udało się pobrać podglądu tej strony. Wpisz tytuł w polu „Wyświetlany tekst”, a karta powstanie bez zdjęcia." };
  }
}

export type PostState = { error?: string; hints?: string[]; saved?: string };

export async function savePostAction(_: PostState, form: FormData): Promise<PostState> {
  await requireAdmin();
  const intent = String(form.get("intent")); // draft | publish | schedule
  const id = String(form.get("id") || "") || undefined;
  const type = form.get("type") === "notatka" ? "notatka" : "aktualnosc";
  const title = String(form.get("title") ?? "").trim();
  const slug = slugify(String(form.get("slug") || title));
  const excerpt = String(form.get("excerpt") ?? "").trim().slice(0, 200);
  let body: object;
  try {
    body = JSON.parse(String(form.get("body") || "{}"));
  } catch {
    return { error: "Nie udało się odczytać treści." };
  }
  if (!title || !slug) return { error: "Podaj tytuł." };

  // Photo: a new upload replaces it, "usuń" clears it, otherwise the current one stays.
  let image_url: string | null = String(form.get("image_url") || "") || null;
  const file = form.get("image");
  if (file instanceof File && file.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return { error: "Zdjęcie musi być w formacie JPG, PNG lub WebP." };
    if (file.size > 5 * 1024 * 1024) return { error: "Zdjęcie może mieć najwyżej 5 MB." };
    try {
      image_url = await db().uploadImage(file);
    } catch (e) {
      console.error("Post photo upload failed:", e);
      return { error: "Nie udało się zapisać zdjęcia. Spróbuj ponownie lub zapisz wpis bez zdjęcia." };
    }
  } else if (form.get("remove_image")) {
    image_url = null;
  }

  let status: PostStatus = "draft";
  let published_at: string | null = String(form.get("published_at") || "") || null;
  if (intent === "publish") {
    status = "published";
    published_at = published_at && Date.parse(published_at) <= Date.now() ? published_at : new Date().toISOString();
  } else if (intent === "schedule") {
    const when = String(form.get("schedule_at") || "");
    if (!when) return { error: "Wybierz datę publikacji." };
    status = "scheduled";
    published_at = warsawToUtc(when.slice(0, 10), when.slice(11, 16)).toISOString();
  }

  let result: { id: string } | "slug-taken";
  try {
    result = await db().savePost({
      id,
      type,
      area: type === "notatka" ? String(form.get("area") || "") || null : null,
      title,
      slug,
      excerpt,
      body_json: body,
      legal_state_date: type === "notatka" ? String(form.get("legal_state_date") || "") || null : null,
      image_url,
      status,
      published_at,
    });
  } catch (e) {
    console.error("Saving a post failed:", e);
    return { error: "Nie udało się zapisać wpisu. Spróbuj ponownie za chwilę." };
  }
  if (result === "slug-taken") return { error: "Wpis o takim adresie już istnieje. Zmień adres wpisu." };
  refresh();
  if (!id) redirect(`/admin/wpisy/${result.id}`);
  return { saved: status === "published" ? "Opublikowano." : status === "scheduled" ? "Zaplanowano." : "Zapisano szkic." };
}

export async function deletePostAction(form: FormData) {
  await requireAdmin();
  await db().deletePost(String(form.get("id")));
  refresh();
  redirect("/admin/wpisy");
}
