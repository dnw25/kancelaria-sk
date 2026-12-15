"use client";

import { useActionState, useState } from "react";
import { addException, saveWeek, saveWeekly, saveWindow, type ExceptionState } from "../actions";
import { input, okBtn } from "../ui";

export type Hours = { start: string; end: string };
export type DayRow = { key: string; label: string; hours: Hours[]; tag?: string };

/** One schedule: a row per day with a switch and "od–do" time pickers. Used for the standing schedule and for one week. */
export function ScheduleForm({ rows, week, saveLabel }: { rows: DayRow[]; week?: string; saveLabel: string }) {
  const [message, action, pending] = useActionState(week ? saveWeek : saveWeekly, undefined);
  const [days, setDays] = useState(() => Object.fromEntries(rows.map((r) => [r.key, { on: r.hours.length > 0, hours: r.hours.length ? r.hours : [{ start: "09:30", end: "18:00" }] }])));
  const set = (key: string, change: Partial<(typeof days)[string]>) => setDays({ ...days, [key]: { ...days[key], ...change } });
  const setHours = (key: string, i: number, h: Partial<Hours>) => set(key, { hours: days[key].hours.map((x, j) => (j === i ? { ...x, ...h } : x)) });
  return (
    <form action={action}>
      {week && <input type="hidden" name="week" value={week} />}
      {rows.map((r) => {
        const d = days[r.key];
        return (
          <div key={r.key} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-tint-3 px-6 py-3">
            <label className="flex min-h-10 w-44 cursor-pointer items-center gap-2.5">
              <input type="checkbox" name={`on-${r.key}`} checked={d.on} onChange={(e) => set(r.key, { on: e.target.checked })} className="h-5 w-5 accent-green" />
              <span>
                {r.label}
                {r.tag && <span className="ml-2 text-sm text-text-3">{r.tag}</span>}
              </span>
            </label>
            {d.on ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {d.hours.map((h, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <input type="time" name={`start-${r.key}`} aria-label={`${r.label}: od`} value={h.start} onChange={(e) => setHours(r.key, i, { start: e.target.value })} required className={`${input} w-30`} />
                    <span aria-hidden>do</span>
                    <input type="time" name={`end-${r.key}`} aria-label={`${r.label}: do`} value={h.end} onChange={(e) => setHours(r.key, i, { end: e.target.value })} required className={`${input} w-30`} />
                    {d.hours.length > 1 && (
                      <button type="button" onClick={() => set(r.key, { hours: d.hours.filter((_, j) => j !== i) })} aria-label={`${r.label}: usuń godziny`} className="cursor-pointer px-1 text-sm text-text-3 underline hover:text-error">
                        usuń
                      </button>
                    )}
                  </span>
                ))}
                <button type="button" onClick={() => set(r.key, { hours: [...d.hours, { start: "", end: "" }] })} className="cursor-pointer text-sm text-green underline">
                  dodaj godziny
                </button>
              </div>
            ) : (
              <span className="text-text-3">nieczynne</span>
            )}
          </div>
        );
      })}
      <div className="flex items-center gap-4 px-6 py-4">
        <button className={okBtn} disabled={pending}>{saveLabel}</button>
        {message && <p role="status" className="text-sm">{message}</p>}
      </div>
    </form>
  );
}

export function ExceptionForm() {
  const [state, action, pending] = useActionState<ExceptionState, FormData>(addException, {});
  const [kind, setKind] = useState("block-day");
  // Controlled, so the values survive the form reset after the warning round-trip.
  const [v, setV] = useState({ from: "", to: "", start: "", end: "", note: "" });
  const field = (name: keyof typeof v) => ({ name, value: v[name], onChange: (e: { target: { value: string } }) => setV({ ...v, [name]: e.target.value }) });
  return (
    <form action={action} className="grid gap-4 px-6 py-5">
      <fieldset className="flex flex-wrap gap-x-6 gap-y-2">
        <legend className="mb-2 font-semibold">Co zmienić</legend>
        {[["block-day", "Zablokuj cały dzień"], ["block-hours", "Zablokuj godziny"], ["extra", "Dodaj godziny"]].map(([v, l]) => (
          <label key={v} className="flex min-h-11 items-center gap-2">
            <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="h-5 w-5 accent-green" />
            {l}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-col gap-1">Od dnia<input type="date" {...field("from")} required className={input} /></label>
        <label className="flex flex-col gap-1">Do dnia (opcjonalnie)<input type="date" {...field("to")} className={input} /></label>
        {kind !== "block-day" && (
          <>
            <label className="flex flex-col gap-1">Od godziny<input type="time" {...field("start")} required className={input} /></label>
            <label className="flex flex-col gap-1">Do godziny<input type="time" {...field("end")} required className={input} /></label>
          </>
        )}
      </div>
      <label className="flex flex-col gap-1">Powód (dla siebie)<input {...field("note")} className={input} /></label>
      {state.warn && (
        <div role="alert" className="text-error">
          <p className="mb-2">{state.warn}</p>
          <label className="flex items-center gap-2 text-ink"><input type="checkbox" name="confirmed" className="h-5 w-5 accent-green" /> Rozumiem</label>
        </div>
      )}
      {state.error && <p role="alert" className="text-error">{state.error}</p>}
      <div className="flex items-center gap-4">
        <button className={okBtn} disabled={pending}>Zapisz wyjątek</button>
        {state.message && <p role="status" className="text-sm">{state.message}</p>}
      </div>
    </form>
  );
}

export function WindowForm({ minNotice, maxWeeks }: { minNotice: number; maxWeeks: number }) {
  const [message, action, pending] = useActionState(saveWindow, undefined);
  return (
    <form action={action} className="flex flex-wrap items-end gap-4 px-6 py-5">
      <label className="flex flex-col gap-1">Najwcześniej (godzin przed)<input type="number" name="min_notice_hours" min={0} max={336} defaultValue={minNotice} className={`${input} w-32`} /></label>
      <label className="flex flex-col gap-1">Najpóźniej (tygodni naprzód)<input type="number" name="max_weeks_ahead" min={1} max={52} defaultValue={maxWeeks} className={`${input} w-32`} /></label>
      <button className={okBtn} disabled={pending}>Zapisz</button>
      {message && <p role="status" className="text-sm">{message}</p>}
    </form>
  );
}
