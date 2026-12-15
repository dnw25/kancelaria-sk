// Free-slot calculation. Pure: everything it needs is passed in. All wall-clock times are Europe/Warsaw.

export type Rule = { weekday: number; start_time: string; end_time: string }; // weekday 0 = Sunday
export type Exception = { date: string; start_time: string | null; end_time: string | null; kind: "block" | "extra" | "hours" }; // "hours" replaces the weekly rules for that date
export type Busy = { starts_at: string; ends_at: string };
export type SlotInput = {
  rules: Rule[];
  exceptions: Exception[];
  busy: Busy[];
  durationMin: number;
  bufferMin: number;
  minNoticeHours: number;
  maxWeeksAhead: number;
  now: Date;
};
export type Slot = { start: Date; end: Date };

const TZ = "Europe/Warsaw";
const STEP_MIN = 30;
const MIN = 60_000;

/** Offset of Warsaw from UTC at a given instant, in minutes (60 in winter, 120 in summer). */
function warsawOffset(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(at);
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return (Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute")) - at.getTime()) / MIN;
}

/** "2027-03-29" + "09:30" in Warsaw -> the UTC instant. */
export function warsawToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let t = wall - warsawOffset(new Date(wall)) * MIN;
  t = wall - warsawOffset(new Date(t)) * MIN; // second pass settles days when the clocks change
  return new Date(t);
}

/** The Warsaw calendar date of an instant, "YYYY-MM-DD". */
export function warsawDate(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(at);
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Polish public holidays (dni ustawowo wolne od pracy), including Wigilia from 2025. */
export function polishHolidays(year: number): Set<string> {
  // Anonymous Gregorian algorithm for Easter Sunday.
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const fixed = ["01-01", "01-06", "05-01", "05-03", "08-15", "11-01", "11-11", "12-25", "12-26"];
  if (year >= 2025) fixed.push("12-24");
  return new Set([
    ...fixed.map((md) => `${year}-${md}`),
    easter,
    addDays(easter, 1), // Poniedziałek Wielkanocny
    addDays(easter, 49), // Zielone Świątki
    addDays(easter, 60), // Boże Ciało
  ]);
}

type Interval = [number, number]; // epoch ms

function subtract(windows: Interval[], cut: Interval): Interval[] {
  return windows.flatMap(([s, e]): Interval[] => {
    if (cut[1] <= s || cut[0] >= e) return [[s, e]];
    const out: Interval[] = [];
    if (cut[0] > s) out.push([s, cut[0]]);
    if (cut[1] < e) out.push([cut[1], e]);
    return out;
  });
}

export function freeSlots(input: SlotInput): Slot[] {
  const { rules, exceptions, busy, durationMin, bufferMin, now } = input;
  const earliest = now.getTime() + input.minNoticeHours * 60 * MIN;
  const latest = now.getTime() + input.maxWeeksAhead * 7 * 24 * 60 * MIN;
  const busyMs: Interval[] = busy.map((b) => [Date.parse(b.starts_at) - bufferMin * MIN, Date.parse(b.ends_at) + bufferMin * MIN]);
  const holidays = new Map<number, Set<string>>();
  const isHoliday = (date: string) => {
    const y = Number(date.slice(0, 4));
    if (!holidays.has(y)) holidays.set(y, polishHolidays(y));
    return holidays.get(y)!.has(date);
  };

  const slots: Slot[] = [];
  const lastDate = warsawDate(new Date(latest));
  for (let date = warsawDate(now); date <= lastDate; date = addDays(date, 1)) {
    const dayExceptions = exceptions.filter((x) => x.date === date);
    if (dayExceptions.some((x) => x.kind === "block" && !x.start_time)) continue; // whole day blocked

    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const toInterval = (s: string, e: string): Interval => [warsawToUtc(date, s).getTime(), warsawToUtc(date, e).getTime()];
    const dayHours = dayExceptions.filter((x) => x.kind === "hours");
    let windows: Interval[] = [
      ...(dayHours.length
        ? dayHours.map((x) => toInterval(x.start_time!, x.end_time!))
        : isHoliday(date) ? [] : rules.filter((r) => r.weekday === weekday).map((r) => toInterval(r.start_time, r.end_time))),
      ...dayExceptions.filter((x) => x.kind === "extra").map((x) => toInterval(x.start_time!, x.end_time!)),
    ];
    for (const x of dayExceptions) if (x.kind === "block") windows = subtract(windows, toInterval(x.start_time!, x.end_time!));

    for (const [ws, we] of windows) {
      for (let s = ws; s + durationMin * MIN <= we; s += STEP_MIN * MIN) {
        const e = s + durationMin * MIN;
        if (s < earliest || s > latest) continue;
        if (busyMs.some(([bs, be]) => s < be && e > bs)) continue;
        if (slots.some((x) => x.start.getTime() === s)) continue; // overlapping rule and extra windows
        slots.push({ start: new Date(s), end: new Date(e) });
      }
    }
  }
  return slots.sort((a, b) => a.start.getTime() - b.start.getTime());
}
