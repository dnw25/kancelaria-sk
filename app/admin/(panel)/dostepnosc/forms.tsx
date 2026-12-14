"use client";

import { useActionState, useState } from "react";
import { addException, saveWeekly, saveWindow, type ExceptionState } from "../actions";
import { input, okBtn } from "../ui";

const DAYS: [number, string][] = [[1, "Poniedziałek"], [2, "Wtorek"], [3, "Środa"], [4, "Czwartek"], [5, "Piątek"], [6, "Sobota"], [0, "Niedziela"]];

export function WeeklyForm({ initial }: { initial: Record<number, string> }) {
  const [message, action, pending] = useActionState(saveWeekly, undefined);
  return (
    <form action={action}>
      {DAYS.map(([wd, name]) => (
        <div key={wd} className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-4 border-b border-tint-3 px-6 py-3">
          <label className="flex items-center gap-2.5">
            <input type="checkbox" name={`on-${wd}`} defaultChecked={Boolean(initial[wd])} className="h-5 w-5 accent-green" />
            {name}
          </label>
          <input
            name={`ranges-${wd}`}
            aria-label={`Godziny: ${name}`}
            defaultValue={initial[wd] ?? ""}
            placeholder="np. 9:30-13:00, 14:00-18:00"
            className={input}
          />
        </div>
      ))}
      <div className="flex items-center gap-4 px-6 py-4">
        <button className={okBtn} disabled={pending}>Zapisz grafik</button>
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
      <label className="flex flex-col gap-1">Powód (widoczny tylko w panelu)<input {...field("note")} className={input} /></label>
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
