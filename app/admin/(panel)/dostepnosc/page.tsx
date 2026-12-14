import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import { formatDateShort, formatTime } from "@/lib/format";
import { warsawDate } from "@/lib/slots";
import { deleteException } from "../actions";
import { AdminTitle, Card, Loading, smallBtn } from "../ui";
import { ExceptionForm, WeeklyForm, WindowForm } from "./forms";

export const metadata = { title: "Dostępność" };

const hm = (t: string) => t.slice(0, 5).replace(/^0/, "");

async function Availability() {
  await connection();
  await requireAdmin();
  const now = new Date();
  const today = warsawDate(now);
  const [rules, exceptions, settings, types] = await Promise.all([
    db().rules(),
    db().exceptions(today, "9999-12-31"),
    db().settings(),
    db().consultationTypes(),
  ]);
  const weekly: Record<number, string> = {};
  for (const r of rules) weekly[r.weekday] = [weekly[r.weekday], `${hm(r.start_time)}-${hm(r.end_time)}`].filter(Boolean).join(", ");

  // "Tak widzą to klienci": office slots for the next 7 days, with the real notice period.
  const office = types.find((t) => t.mode === "office") ?? types[0];
  const week = (await slotsFor(office, now)).filter((s) => s.start.getTime() < now.getTime() + 8 * 86_400_000);
  const byDay = new Map<string, string[]>();
  for (const s of week) byDay.set(warsawDate(s.start), [...(byDay.get(warsawDate(s.start)) ?? []), formatTime(s.start)]);

  return (
    <>
      <AdminTitle title="Dostępność" />
      <p className="-mt-5 mb-8 text-text-3">Ustal stały grafik, a potem blokuj lub dodawaj pojedyncze dni. Klienci widzą tylko wolne terminy. Święta państwowe są zablokowane automatycznie; aby przyjmować w święto, dodaj godziny.</p>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card title="Tygodniowy grafik" aside={types.map((t) => `${t.name}: ${t.duration_min} min`).join(" · ")}>
          <WeeklyForm initial={weekly} />
        </Card>
        <Card title="Wyjątki">
          <ExceptionForm />
          <ul className="border-t border-rule">
            {exceptions.length === 0 && <li className="px-6 py-4 text-text-3">Brak zaplanowanych wyjątków.</li>}
            {exceptions.map((x) => (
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
      </div>
      <Card title="Okno rezerwacji">
        <WindowForm minNotice={settings.min_notice_hours} maxWeeks={settings.max_weeks_ahead} />
      </Card>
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

export default function Dostepnosc() {
  return (
    <Suspense fallback={<Loading />}>
      <Availability />
    </Suspense>
  );
}
