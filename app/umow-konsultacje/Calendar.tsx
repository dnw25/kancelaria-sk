"use client";

import { useRef, useState, type KeyboardEvent } from "react";

const WEEKDAYS = ["pn", "wt", "śr", "cz", "pt", "sb", "nd"];
const monthName = (y: number, m: number) =>
  new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const shift = (date: string, days: number) => {
  const [y, m, d] = date.split("-").map(Number);
  return iso(y, m - 1, d + days);
};
const longLabel = (date: string) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

/**
 * Month calendar following the ARIA grid pattern: one tab stop, arrow keys move between days
 * (across months too), Enter or Space selects. Days without free slots are aria-disabled.
 */
export function Calendar({ available, selected, onSelect }: { available: Set<string>; selected: string | null; onSelect: (date: string) => void }) {
  const first = [...available].sort()[0] ?? new Date().toISOString().slice(0, 10);
  const [focus, setFocus] = useState(selected ?? first);
  const [y, m] = focus.split("-").map(Number);
  const grid = useRef<HTMLTableElement>(null);

  const lastAvailable = [...available].sort().at(-1) ?? first;
  const minMonth = first.slice(0, 7);
  const maxMonth = lastAvailable.slice(0, 7);
  const thisMonth = focus.slice(0, 7);

  const moveTo = (date: string) => {
    setFocus(date);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus());
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = shift(focus, step);
    if (next.slice(0, 7) < minMonth || next.slice(0, 7) > maxMonth) return;
    moveTo(next);
  };

  // Monday-first weeks covering the focused month.
  const firstDow = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => iso(y, m - 1, i + 1))];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const navBtn = "h-11 w-11 cursor-pointer rounded-sm border border-rule text-lg disabled:cursor-default disabled:opacity-30";
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <button type="button" className={navBtn} aria-label="Poprzedni miesiąc" disabled={thisMonth <= minMonth} onClick={() => setFocus(iso(y, m - 2, 1))}>‹</button>
        <h2 id="cal-month" className="font-serif text-2xl first-letter:uppercase" aria-live="polite">{monthName(y, m - 1)}</h2>
        <button type="button" className={navBtn} aria-label="Następny miesiąc" disabled={thisMonth >= maxMonth} onClick={() => setFocus(iso(y, m, 1))}>›</button>
      </div>
      <table ref={grid} role="grid" aria-labelledby="cal-month" className="w-full table-fixed border-separate border-spacing-1.5" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="pb-1 text-[13px] font-normal text-text-3">{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                if (!date) return <td key={j} />;
                const free = available.has(date);
                const isSel = date === selected;
                const isFocus = date === focus;
                return (
                  <td key={date} role="gridcell" aria-selected={isSel}>
                    <button
                      type="button"
                      data-date={date}
                      tabIndex={isFocus ? 0 : -1}
                      aria-disabled={!free}
                      aria-label={`${longLabel(date)}${free ? "" : ", brak wolnych terminów"}`}
                      title={free ? undefined : "Brak wolnych terminów"}
                      onClick={() => {
                        setFocus(date);
                        if (free) onSelect(date);
                      }}
                      className={`h-12 w-full rounded-sm border text-[15px] tabular-nums ${
                        isSel ? "border-green bg-green text-white" : free ? "cursor-pointer border-rule bg-white hover:border-green" : "cursor-default border-transparent text-text-3/70"
                      }`}
                    >
                      {Number(date.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[13px] text-text-3">Wyszarzone dni: brak wolnych terminów. Godziny podane są w czasie polskim.</p>
    </div>
  );
}
