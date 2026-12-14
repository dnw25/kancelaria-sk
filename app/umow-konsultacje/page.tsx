import { connection } from "next/server";
import { Suspense } from "react";
import { slotsFor } from "@/lib/booking";
import { db } from "@/lib/db";
import { BookingFlow } from "./BookingFlow";

async function BookingData() {
  await connection();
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
