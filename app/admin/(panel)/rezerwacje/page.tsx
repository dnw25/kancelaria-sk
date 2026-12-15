import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { serverNow, slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import type { Booking, BookingStatus, ConsultationType } from "@/lib/db/types";
import { formatSlot, formatTime } from "@/lib/format";
import { confirmBooking, declineBooking, markBooking, saveInternalNote } from "../actions";
import { areaName, shortDate } from "../BookingRow";
import { AdminTitle, Loading, noBtn, okBtn, plainBtn } from "../ui";
import { Reschedule } from "./Reschedule";

export const metadata = { title: "Rezerwacje" };

const TABS: { key: string; label: string; statuses: BookingStatus[]; past?: boolean }[] = [
  { key: "oczekujace", label: "Oczekujące", statuses: ["pending"] },
  { key: "potwierdzone", label: "Potwierdzone", statuses: ["confirmed"] },
  { key: "przeszle", label: "Przeszłe", statuses: ["confirmed", "done", "no_show"], past: true },
  { key: "odrzucone", label: "Odrzucone / anulowane", statuses: ["declined", "cancelled", "expired"] },
];
const STATUS_PL: Record<BookingStatus, string> = {
  pending: "oczekuje", confirmed: "potwierdzona", declined: "odrzucona", cancelled: "odwołana", expired: "wygasła", done: "odbyta", no_show: "nieobecność",
};

async function Detail({ b, type }: { b: Booking; type: ConsultationType }) {
  const options = (await slotsFor(type, serverNow(), 0)).slice(0, 200).map((s) => ({ value: s.start.toISOString(), label: formatSlot(s.start) }));
  const past = Date.parse(b.starts_at) < serverNow().getTime();
  return (
    <section aria-labelledby="detail-title" className="border border-rule bg-tint-2 p-6 lg:sticky lg:top-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id="detail-title" className="font-serif text-2xl">{b.name}</h2>
        <Link href="?" className="text-sm" aria-label="Zamknij szczegóły">Zamknij</Link>
      </div>
      <dl className="mb-6 grid grid-cols-[130px_minmax(0,1fr)] gap-x-4 gap-y-2 [&_dt]:text-text-3">
        <dt>Termin</dt><dd>{formatSlot(new Date(b.starts_at))}</dd>
        <dt>Rodzaj</dt><dd>{type.name}</dd>
        <dt>Status</dt><dd>{STATUS_PL[b.status]}</dd>
        <dt>Telefon</dt><dd><a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a></dd>
        <dt>E-mail</dt><dd className="break-all"><a href={`mailto:${b.email}`}>{b.email}</a></dd>
        <dt>Dziedzina</dt><dd>{areaName(b.area)}</dd>
        <dt>Strona przeciwna</dt><dd>{b.opposing_party || "nie podano"}</dd>
        <dt>Wiadomość</dt><dd className="whitespace-pre-wrap">{b.note || "brak"}</dd>
      </dl>
      <div className="mb-6 flex flex-wrap gap-2">
        {b.status === "pending" && (
          <form action={confirmBooking} className="flex items-center gap-2"><input type="hidden" name="id" value={b.id} /><button className={okBtn}>Potwierdź</button><span className="text-sm text-text-3">Klient dostanie e-mail i SMS.</span></form>
        )}
        {(b.status === "pending" || b.status === "confirmed") && !past && (
          <details className="group">
            <summary className={`${noBtn} list-none`}>Odrzuć</summary>
            <form action={declineBooking} className="mt-2 flex items-center gap-2">
              <input type="hidden" name="id" value={b.id} />
              <span className="text-sm">Klient dostanie e-mail bez podania przyczyny.</span>
              <button className={noBtn}>Tak, odrzuć</button>
            </form>
          </details>
        )}
        {b.status === "confirmed" && past && (
          <>
            <form action={markBooking}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="done" /><button className={plainBtn}>Oznacz jako odbytą</button></form>
            <form action={markBooking}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="no_show" /><button className={plainBtn}>Nieobecność</button></form>
          </>
        )}
      </div>
      {(b.status === "pending" || b.status === "confirmed") && !past && <div className="mb-6"><Reschedule id={b.id} options={options} /></div>}
      <form action={saveInternalNote} className="flex flex-col gap-2">
        <input type="hidden" name="id" value={b.id} />
        <label htmlFor="internal_note" className="text-sm text-text-3">Notatka wewnętrzna (widoczna tylko w panelu)</label>
        <textarea id="internal_note" name="internal_note" rows={3} defaultValue={b.internal_note ?? ""} className="rounded-sm border border-border bg-white p-3" />
        <button className={`${plainBtn} self-start`}>Zapisz notatkę</button>
      </form>
    </section>
  );
}

async function Bookings({ searchParams }: { searchParams: PageProps<"/admin/rezerwacje">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab) ?? TABS[0];
  const now = serverNow().getTime();
  const types = await db().consultationTypes();
  const list = (await db().listBookings({ statuses: tab.statuses }))
    .filter((b) => (tab.key === "potwierdzone" ? Date.parse(b.starts_at) >= now : tab.past ? Date.parse(b.starts_at) < now : true))
    .sort((a, b) => (tab.past || tab.key === "odrzucone" ? b.starts_at.localeCompare(a.starts_at) : a.starts_at.localeCompare(b.starts_at)));
  const selected = typeof sp.id === "string" ? await db().bookingById(sp.id) : null;
  const typeOf = (id: number) => types.find((t) => t.id === id)!;

  return (
    <>
      <AdminTitle title="Rezerwacje" />
      <nav aria-label="Status" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`} aria-current={t === tab ? "page" : undefined} className={t === tab ? `${okBtn} hover:text-white` : plainBtn}>
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="border border-rule bg-white">
          {list.length === 0 && <p className="px-6 py-5 text-text-3">Brak rezerwacji.</p>}
          {list.map((b) => (
            <Link
              key={b.id}
              href={`?tab=${tab.key}&id=${b.id}`}
              aria-current={selected?.id === b.id ? "true" : undefined}
              className="grid gap-x-5 gap-y-1 border-b border-tint-3 px-6 py-4 text-ink last:border-b-0 hover:bg-tint-2 hover:text-ink aria-[current]:bg-tint-1 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,1fr)_110px]"
            >
              <span className="font-semibold tabular-nums">{shortDate(b.starts_at)} · {formatTime(new Date(b.starts_at))}</span>
              <span>{b.name} <span className="text-sm text-text-3">· {b.phone}</span></span>
              <span className="text-sm text-text-3">{typeOf(b.type_id).name} · {areaName(b.area)}</span>
              <span className="text-sm">{STATUS_PL[b.status]}</span>
            </Link>
          ))}
        </div>
        {selected && <Detail b={selected} type={typeOf(selected.type_id)} />}
      </div>
    </>
  );
}

export default function Rezerwacje(props: PageProps<"/admin/rezerwacje">) {
  return (
    <Suspense fallback={<Loading />}>
      <Bookings searchParams={props.searchParams} />
    </Suspense>
  );
}
