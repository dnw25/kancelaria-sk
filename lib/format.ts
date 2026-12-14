const TZ = "Europe/Warsaw";

/** "14 grudnia 2026" */
export function formatDateLong(d: Date): string {
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d);
}

/** "14.12.2026" */
export function formatDateShort(d: Date): string {
  return new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TZ }).format(d);
}

/** "9:30" (24 h clock, no leading zero on the hour) */
export function formatTime(d: Date): string {
  return new Intl.DateTimeFormat("pl-PL", { hour: "numeric", minute: "2-digit", hourCycle: "h23", timeZone: TZ }).format(d);
}

/** "601697802" or "+48 601-697-802" -> "601 697 802" */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^48(?=\d{9}$)/, "");
  return digits.length === 9 ? digits.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : raw;
}

/** "601 697 802" -> "tel:+48601697802" */
export function telHref(phone: string): string {
  return `tel:+48${formatPhone(phone).replace(/\D/g, "")}`;
}

/** Non-breaking space after one-letter words (a, i, o, u, w, z) so they never end a line. */
export function sierotki(text: string): string {
  return text.replace(/(?<=^|[\s(„])([aiouwz]) /gi, "$1\u00A0");
}

/** "piątek, 18 grudnia 2026, 10:00" */
export function formatSlot(d: Date): string {
  const day = new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d);
  return `${day}, ${formatTime(d)}`;
}
