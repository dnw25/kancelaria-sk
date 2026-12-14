import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateLong, formatTime } from "@/lib/format";
import { warsawDate, warsawToUtc } from "@/lib/slots";
import { PendingRow, shortDate } from "../BookingRow";
import { AdminTitle, Card, Loading, okBtn, plainBtn } from "../ui";

export const metadata = { title: "Pulpit" };

async function Dashboard() {
  await connection();
  await requireAdmin();
  const now = new Date();
  const today = warsawDate(now);
  const dayAfter = warsawDate(new Date(now.getTime() + 2 * 86_400_000));
  const [types, pending, soon] = await Promise.all([
    db().consultationTypes(),
    db().listBookings({ statuses: ["pending"] }),
    db().listBookings({ statuses: ["confirmed"], from: warsawToUtc(today, "00:00"), to: warsawToUtc(dayAfter, "00:00") }),
  ]);
  const typeOf = (id: number) => types.find((t) => t.id === id);
  return (
    <>
      <AdminTitle
        title="Pulpit"
        sub={formatDateLong(now)}
        actions={
          <>
            <Link href="/admin/dostepnosc" className={plainBtn}>Zablokuj dzień</Link>
            <Link href="/admin/wpisy/nowy" className={`${okBtn} hover:text-white`}>Nowy wpis</Link>
          </>
        }
      />
      <Card title="Do potwierdzenia" aside="Niepotwierdzone prośby wygasają po 48 h">
        {pending.length ? pending.map((b) => <PendingRow key={b.id} b={b} type={typeOf(b.type_id)} />) : <p className="px-6 py-5 text-text-3">Brak próśb do potwierdzenia.</p>}
      </Card>
      <Card title="Dzisiaj i jutro">
        {soon.length ? (
          soon.map((b) => (
            <div key={b.id} className="grid grid-cols-[150px_minmax(0,1fr)] gap-5 border-b border-tint-3 px-6 py-4 last:border-b-0">
              <p className="font-semibold tabular-nums">
                {warsawDate(new Date(b.starts_at)) === today ? "dziś" : shortDate(b.starts_at)} {formatTime(new Date(b.starts_at))}
              </p>
              <p>
                <Link href={`/admin/rezerwacje?id=${b.id}`} className="text-ink">{b.name}</Link>{" "}
                <span className="text-sm text-text-3">· {typeOf(b.type_id)?.name}</span>
              </p>
            </div>
          ))
        ) : (
          <p className="px-6 py-5 text-text-3">Brak potwierdzonych wizyt.</p>
        )}
      </Card>
    </>
  );
}

export default function Pulpit() {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard />
    </Suspense>
  );
}
