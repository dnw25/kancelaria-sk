import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import { formatDateShort, formatTime } from "@/lib/format";
import { polishHolidays, warsawDate } from "@/lib/slots";
import { deleteException } from "../actions";
import Link from "next/link";
import { AdminTitle, Card, Loading, smallBtn } from "../ui";
import { ExceptionForm, ScheduleForm, WindowForm, type DayRow } from "./forms";

export const metadata = { title: "Dostępność" };

const hm = (t: string) => t.slice(0, 5).replace(/^0/, "");
const DAYS: [number, string][] = [[1, "Poniedziałek"], [2, "Wtorek"], [3, "Środa"], [4, "Czwartek"], [5, "Piątek"], [6, "Sobota"], [0, "Niedziela"]];
const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const mondayOf = (date: string) => addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7));
const fmt = (date: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pl-PL", { ...o, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
const toHours = (r: { start_time: string | null; end_time: string | null }) => ({ start: r.start_time!.slice(0, 5), end: r.end_time!.slice(0, 5) });

async function Availability({ searchParams }: { searchParams: PageProps<"/admin/dostepnosc">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const now = new Date();
  const today = warsawDate(now);
  const thisWeek = mondayOf(today);
  const asked = (await searchParams).tydzien;
  const week = typeof asked === "string" && /^\d{4}-\d{2}-\d{2}$/.test(asked) && mondayOf(asked) > thisWeek ? mondayOf(asked) : thisWeek;
  const dates = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const [rules, exceptions, settings, types] = await Promise.all([
    db().rules(),
    db().exceptions(today < week ? today : week, "9999-12-31"),
    db().settings(),
    db().consultationTypes(),
  ]);

  const standing: DayRow[] = DAYS.map(([wd, name]) => ({ key: String(wd), label: name, hours: rules.filter((r) => r.weekday === wd).map(toHours) }));
  const holidays = new Set([...polishHolidays(Number(dates[0].slice(0, 4))), ...polishHolidays(Number(dates[6].slice(0, 4)))]);
  const weekRows: DayRow[] = dates.map((date) => {
    const day = exceptions.filter((x) => x.date === date);
    const own = day.filter((x) => x.kind === "hours");
    const off = day.some((x) => x.kind === "block" && !x.start_time);
    const wd = new Date(`${date}T12:00:00Z`).getUTCDay();
    const label = fmt(date, { weekday: "short", day: "numeric", month: "numeric" });
    if (own.length) return { key: date, label, hours: own.map(toHours), tag: "zmienione" };
    if (off) return { key: date, label, hours: [], tag: "wolne" };
    if (holidays.has(date)) return { key: date, label, hours: [], tag: "święto" };
    return { key: date, label, hours: standing.find((r) => r.key === String(wd))!.hours };
  });
  const range = `${fmt(dates[0], { day: "numeric", month: "long" })} – ${fmt(dates[6], { day: "numeric", month: "long", year: "numeric" })}`;
  const listed = exceptions.filter((x) => x.kind !== "hours" && x.date >= today);
  const navBtn = `${smallBtn} border border-rule bg-white`;

  // "Tak widzą to klienci": office slots for the next 7 days, with the real notice period.
  const office = types.find((t) => t.mode === "office") ?? types[0];
  const nextDays = (await slotsFor(office, now)).filter((s) => s.start.getTime() < now.getTime() + 8 * 86_400_000);
  const byDay = new Map<string, string[]>();
  for (const s of nextDays) byDay.set(warsawDate(s.start), [...(byDay.get(warsawDate(s.start)) ?? []), formatTime(s.start)]);

  return (
    <>
      <AdminTitle title="Dostępność" />
      <Card title="Godziny w wybranym tygodniu">
        <nav aria-label="Wybór tygodnia" className="flex flex-wrap items-center gap-3 border-b border-rule px-6 py-4">
          {week > thisWeek ? (
            <Link href={`?tydzien=${addDays(week, -7)}`} className={navBtn} aria-label="Poprzedni tydzień">‹</Link>
          ) : (
            <span className={`${navBtn} text-text-3 opacity-50`} aria-hidden>‹</span>
          )}
          <span className="min-w-56 text-center font-semibold tabular-nums">{range}</span>
          <Link href={`?tydzien=${addDays(week, 7)}`} className={navBtn} aria-label="Następny tydzień">›</Link>
          {week !== thisWeek && <Link href="/admin/dostepnosc" className="text-sm text-green underline">bieżący tydzień</Link>}
        </nav>
        <ScheduleForm key={week} rows={weekRows} week={week} saveLabel="Zapisz ten tydzień" />
      </Card>
      <Card title="Stały grafik" aside={types.map((t) => `${t.name}: ${t.duration_min} min`).join(" · ")}>
        <ScheduleForm key={JSON.stringify(rules)} rows={standing} saveLabel="Zapisz stały grafik" />
      </Card>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card title="Urlop i pojedyncze dni">
          <ExceptionForm />
          <ul className="border-t border-rule">
            {listed.length === 0 && <li className="px-6 py-4 text-text-3">Brak zaplanowanych zmian.</li>}
            {listed.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 border-b border-tint-3 px-6 py-3 last:border-b-0">
                <span>
                  <span className="tabular-nums">{formatDateShort(new Date(`${x.date}T12:00:00Z`))}</span>{" "}
                  {x.kind === "extra" ? "dodatkowe godziny" : "blokada"} {x.start_time ? `${hm(x.start_time)}-${hm(x.end_time!)}` : "cały dzień"}
                  {x.note && <span className="text-sm text-text-3"> · {x.note}</span>}
                </span>
                <form action={deleteException}>
                  <input type="hidden" name="id" value={x.id} />
                  <button className={`${smallBtn} text-error underline`} aria-label={`Usuń wyjątek ${x.date}`}>Usuń</button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Okno rezerwacji">
          <WindowForm minNotice={settings.min_notice_hours} maxWeeks={settings.max_weeks_ahead} />
        </Card>
      </div>
      <Card title="Tak widzą to klienci" aside={`${office.name}, najbliższe 7 dni`}>
        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => warsawDate(new Date(now.getTime() + (i + 1) * 86_400_000))).map((d) => (
            <div key={d}>
              <p className="mb-2 font-semibold">{new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`))}</p>
              <p className="text-sm leading-relaxed text-text-3 tabular-nums">{byDay.get(d)?.join(" · ") ?? "brak terminów"}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export default function Dostepnosc(props: PageProps<"/admin/dostepnosc">) {
  return (
    <Suspense fallback={<Loading />}>
      <Availability searchParams={props.searchParams} />
    </Suspense>
  );
}
