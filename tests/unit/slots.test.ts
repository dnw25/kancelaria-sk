import { describe, expect, it } from "vitest";
import { formatTime } from "@/lib/format";
import { freeSlots, polishHolidays, warsawToUtc, type SlotInput } from "@/lib/slots";

const weekdays = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start_time: "09:30", end_time: "18:00" }));
// Monday 4 January 2027, 8:00 Warsaw. Notice 24 h, so Monday is closed and Tuesday is the first bookable day.
const base: SlotInput = {
  rules: weekdays,
  exceptions: [],
  busy: [],
  durationMin: 60,
  bufferMin: 15,
  minNoticeHours: 24,
  maxWeeksAhead: 8,
  now: warsawToUtc("2027-01-04", "08:00"),
};
const times = (input: Partial<SlotInput>, date: string) =>
  freeSlots({ ...base, ...input })
    .filter((s) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw" }).format(s.start) === date)
    .map((s) => formatTime(s.start));

describe("freeSlots", () => {
  it("a normal day: 60 min every 30 min from 9:30, last at 17:00", () => {
    const t = times({}, "2027-01-05");
    expect(t[0]).toBe("9:30");
    expect(t.at(-1)).toBe("17:00");
    expect(t).toHaveLength(16);
  });

  it("30 min phone slots end at 17:30", () => {
    expect(times({ durationMin: 30 }, "2027-01-05").at(-1)).toBe("17:30");
  });

  it("keeps the buffer around an existing booking", () => {
    const busy = [{ starts_at: warsawToUtc("2027-01-05", "12:00").toISOString(), ends_at: warsawToUtc("2027-01-05", "13:00").toISOString() }];
    const t = times({ busy }, "2027-01-05");
    // 10:30–11:30 ends 30 min before (ok); 11:00–12:00 is within the 15 min buffer; 13:00 starts within it too.
    expect(t).toContain("10:30");
    expect(t).not.toContain("11:00");
    expect(t).not.toContain("12:00");
    expect(t).not.toContain("13:00");
    expect(t).toContain("13:30");
  });

  it("skips a blocked day", () => {
    expect(times({ exceptions: [{ date: "2027-01-05", start_time: null, end_time: null, kind: "block" }] }, "2027-01-05")).toEqual([]);
  });

  it("removes blocked hours", () => {
    const t = times({ exceptions: [{ date: "2027-01-05", start_time: "12:00", end_time: "15:00", kind: "block" }] }, "2027-01-05");
    expect(t).toContain("11:00");
    expect(t).not.toContain("11:30");
    expect(t).not.toContain("14:00");
    expect(t).toContain("15:00");
  });

  it("adds extra hours on a weekend", () => {
    const t = times({ exceptions: [{ date: "2027-01-09", start_time: "10:00", end_time: "12:00", kind: "extra" }] }, "2027-01-09");
    expect(t).toEqual(["10:00", "10:30", "11:00"]);
  });

  it("hours set for one day replace the weekly schedule, also on a holiday", () => {
    const hours = (date: string) => ({ date, start_time: "12:00", end_time: "14:00", kind: "hours" as const });
    expect(times({ exceptions: [hours("2027-01-05")] }, "2027-01-05")).toEqual(["12:00", "12:30", "13:00"]);
    expect(times({ exceptions: [hours("2027-01-06")] }, "2027-01-06")).toEqual(["12:00", "12:30", "13:00"]);
    expect(times({ exceptions: [hours("2027-01-05")] }, "2027-01-07")).toHaveLength(16);
  });

  it("is closed on public holidays (Trzech Króli, Easter Monday, Wigilia)", () => {
    expect(times({}, "2027-01-06")).toEqual([]);
    expect(times({ now: warsawToUtc("2027-03-20", "08:00") }, "2027-03-29")).toEqual([]);
    expect(times({ now: warsawToUtc("2027-12-01", "08:00") }, "2027-12-24")).toEqual([]);
  });

  it("respects the booking window", () => {
    const all = freeSlots(base);
    expect(all[0].start.getTime()).toBeGreaterThanOrEqual(base.now.getTime() + 24 * 3600_000);
    expect(all.at(-1)!.start.getTime()).toBeLessThanOrEqual(base.now.getTime() + 8 * 7 * 24 * 3600_000);
    // Monday 4 Jan at 8:00 + 24 h: Tuesday's slots from 9:30 are fine, Monday has none.
    expect(times({}, "2027-01-04")).toEqual([]);
  });

  it("keeps wall-clock times on the days the clocks change", () => {
    const extra = (date: string) => [{ date, start_time: "09:30", end_time: "11:30", kind: "extra" as const }];
    // 28.03.2027: clocks go forward (UTC+1 -> UTC+2).
    const spring = freeSlots({ ...base, now: warsawToUtc("2027-03-20", "08:00"), exceptions: extra("2027-03-28") }).filter(
      (s) => s.start.toISOString().startsWith("2027-03-28"),
    );
    expect(spring.map((s) => s.start.toISOString())).toEqual(["2027-03-28T07:30:00.000Z", "2027-03-28T08:00:00.000Z", "2027-03-28T08:30:00.000Z"]);
    // 31.10.2027: clocks go back (UTC+2 -> UTC+1).
    const autumn = freeSlots({ ...base, now: warsawToUtc("2027-10-25", "08:00"), exceptions: extra("2027-10-31") }).filter(
      (s) => s.start.toISOString().startsWith("2027-10-31"),
    );
    expect(autumn[0].start.toISOString()).toBe("2027-10-31T08:30:00.000Z");
    // The Monday after each change.
    expect(times({ now: warsawToUtc("2027-03-20", "08:00") }, "2027-03-29")).toEqual([]); // Easter Monday 2027
    expect(times({ now: warsawToUtc("2027-10-25", "08:00") }, "2027-11-02")[0]).toBe("9:30");
  });
});

describe("polishHolidays", () => {
  it("knows the movable feasts for 2027", () => {
    const h = polishHolidays(2027);
    for (const d of ["2027-03-28", "2027-03-29", "2027-05-16", "2027-05-27", "2027-12-24"]) expect(h.has(d)).toBe(true);
  });
});
