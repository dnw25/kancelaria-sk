"use client";

import { useActionState } from "react";
import { rescheduleBooking } from "../actions";
import { input, plainBtn } from "../ui";

export function Reschedule({ id, options }: { id: string; options: { value: string; label: string }[] }) {
  const [message, action, pending] = useActionState(rescheduleBooking, undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="starts_at" className="text-sm text-text-3">Zmień termin (klient dostanie e-mail i SMS)</label>
      <div className="flex flex-wrap gap-2">
        <input type="hidden" name="id" value={id} />
        <select id="starts_at" name="starts_at" className={input} required>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button type="submit" className={plainBtn} disabled={pending}>Zmień termin</button>
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </form>
  );
}
