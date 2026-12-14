import Link from "next/link";
import { areas } from "@/content/areas";
import type { Booking, ConsultationType } from "@/lib/db/types";
import { formatTime } from "@/lib/format";
import { confirmBooking, declineBooking } from "./actions";
import { noBtn, okBtn } from "./ui";

export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(iso));
export const areaName = (slug: string | null) => (slug === "inna" ? "Inna / nie wiem" : areas.find((a) => a.slug === slug)?.title ?? "Dziedzina nie podana");

export function PendingRow({ b, type }: { b: Booking; type?: ConsultationType }) {
  return (
    <div className="grid gap-x-5 gap-y-2 border-b border-tint-3 px-6 py-4.5 last:border-b-0 md:grid-cols-[150px_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center">
      <div>
        <p className="font-semibold tabular-nums">{shortDate(b.starts_at)} · {formatTime(new Date(b.starts_at))}</p>
        <p className="text-[13px] text-text-3">{type?.name}</p>
      </div>
      <div>
        <Link href={`/admin/rezerwacje?id=${b.id}`} className="text-ink underline underline-offset-3">{b.name}</Link>
        <p className="text-[13px] text-text-3">{b.phone} · {b.email}</p>
      </div>
      <p className="text-sm text-text-3">
        {areaName(b.area)}
        <br />
        Strona przeciwna: {b.opposing_party || "nie podano"}
      </p>
      <div className="flex gap-2 md:justify-end">
        <form action={declineBooking}>
          <input type="hidden" name="id" value={b.id} />
          <button type="submit" className={noBtn} aria-label={`Odrzuć: ${b.name}`}>Odrzuć</button>
        </form>
        <form action={confirmBooking}>
          <input type="hidden" name="id" value={b.id} />
          <button type="submit" className={okBtn} aria-label={`Potwierdź: ${b.name}`}>Potwierdź</button>
        </form>
      </div>
    </div>
  );
}
