import type { Metadata } from "next";
import Link from "next/link";
import { refresh } from "next/cache";
import { connection } from "next/server";
import { Suspense } from "react";
import { Button, UpperLink } from "@/components/ui";
import { canCancelOnline, hashToken } from "@/lib/booking";
import { db } from "@/lib/db";
import { formatSlot, telHref } from "@/lib/format";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Twoja wizyta", robots: { index: false } };

const STATUS: Record<string, string> = {
  pending: "Oczekuje na potwierdzenie przez adwokata.",
  confirmed: "Potwierdzona.",
  declined: "Termin nie mógł zostać przyjęty.",
  cancelled: "Odwołana.",
  expired: "Prośba wygasła, ponieważ nie została potwierdzona w ciągu 48 godzin.",
  done: "Konsultacja odbyła się.",
  no_show: "Konsultacja się nie odbyła.",
};

async function cancel(form: FormData) {
  "use server";
  const token = String(form.get("token"));
  const b = await db().bookingByTokenHash(hashToken(token));
  if (!b || !canCancelOnline(b)) return;
  await db().setBookingStatus(b.id, "cancelled");
  refresh();
}

async function Visit({ params }: { params: PageProps<"/wizyta/[token]">["params"] }) {
  const { token } = await params;
  await connection();
  const c = await getContact();
  const b = await db().bookingByTokenHash(hashToken(token));
  if (!b) {
    return (
      <>
        <h1 className="mb-4 font-serif text-[34px] md:text-[44px]">Nie znaleziono wizyty</h1>
        <p className="text-lg text-text-2">Link jest nieprawidłowy. W razie pytań zadzwoń: <a href={telHref(c.phone)}>{c.phone}</a>.</p>
      </>
    );
  }
  const type = (await db().consultationTypes()).find((t) => t.id === b.type_id);
  const active = b.status === "pending" || b.status === "confirmed";
  const canCancel = canCancelOnline(b);
  return (
    <>
      <h1 className="mb-8 font-serif text-[34px] md:text-[44px]">Twoja wizyta</h1>
      <dl className="mb-10 max-w-160 text-[17px] [&_dd]:mb-5 [&_dt]:text-[15px] [&_dt]:text-text-3">
        <dt>Termin</dt>
        <dd>{formatSlot(new Date(b.starts_at))}</dd>
        <dt>Rodzaj</dt>
        <dd>{type?.name}</dd>
        {type?.mode === "office" && (
          <>
            <dt>Miejsce</dt>
            <dd>{c.street}, {c.city}</dd>
          </>
        )}
        <dt>Status</dt>
        <dd>{STATUS[b.status]}</dd>
      </dl>
      {canCancel && (
        <form action={cancel}>
          <input type="hidden" name="token" value={token} />
          <Button type="submit" variant="secondary">Odwołaj wizytę</Button>
        </form>
      )}
      {active && !canCancel && (
        <p className="text-lg">Do konsultacji zostało mniej niż 24 godziny. Aby ją odwołać, zadzwoń: <a href={telHref(c.phone)}>{c.phone}</a>.</p>
      )}
    </>
  );
}

export default function Wizyta(props: PageProps<"/wizyta/[token]">) {
  return (
    <>
      <header className="on-green bg-green-deep text-white">
        <div className="mx-auto flex h-18 max-w-275 items-center px-5 md:px-10">
          <Link href="/" className="font-wordmark text-lg tracking-[.06em] text-white md:text-[21px]">{site.firm} · {site.person}</Link>
        </div>
      </header>
      <main id="tresc" className="mx-auto w-full max-w-275 flex-1 px-5 py-14 md:px-10">
        <Suspense fallback={<p className="text-text-3">Wczytywanie…</p>}>
          <Visit params={props.params} />
        </Suspense>
        <div className="mt-12"><UpperLink href="/">Strona główna</UpperLink></div>
      </main>
    </>
  );
}
