import { connection } from "next/server";
import { Suspense } from "react";
import { slotsFor } from "@/lib/booking";
import { db, hasDb } from "@/lib/db";
import { telHref } from "@/lib/format";
import { site } from "@/lib/site";
import { BookingFlow } from "./BookingFlow";

async function BookingData() {
  await connection();
  // Until the database is set up on the server, booking online is not possible: point to the phone instead of failing.
  if (!hasDb()) {
    return (
      <p className="text-lg">
        Rezerwacja online jest chwilowo niedostępna. Konsultację można umówić telefonicznie: <a href={telHref(site.phone)}>{site.phone}</a>.
      </p>
    );
  }
  const types = await db().consultationTypes();
  const withSlots = await Promise.all(
    types.map(async (t) => ({ slug: t.slug, name: t.name, mode: t.mode, durationMin: t.duration_min, slots: (await slotsFor(t)).map((s) => s.start.toISOString()) })),
  );
  return <BookingFlow types={withSlots} />;
}

export default function UmowKonsultacje() {
  return (
    <Suspense fallback={<p className="text-text-3">Wczytywanie wolnych terminów…</p>}>
      <BookingData />
    </Suspense>
  );
}
