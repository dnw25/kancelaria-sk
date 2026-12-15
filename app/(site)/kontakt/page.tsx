import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { ButtonLink, UpperLink } from "@/components/ui";
import { telHref } from "@/lib/format";
import { getContact, mapsUrl } from "@/lib/contact";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContact();
  return { title: "Kontakt", description: `Kancelaria Adwokacka, ${c.street}, ${c.city}. Tel. ${c.phone}, ${c.hours}.` };
}

export default async function Kontakt() {
  const c = await getContact();
  return (
    <>
      <PageHead title="Kontakt" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc" className="mx-auto grid max-w-page gap-14 px-5 py-14 md:grid-cols-2 md:gap-24 md:px-15 md:py-22">
        <dl className="text-lg [&_dd]:mb-6 [&_dt]:mb-1 [&_dt]:text-[15px] [&_dt]:text-text-3">
          <dt>Adres</dt>
          <dd>{c.street}<br />{c.city}</dd>
          <dt>Telefon</dt>
          <dd><a href={telHref(c.phone)} className="font-serif text-[26px] text-ink">{c.phone}</a></dd>
          <dt>E-mail</dt>
          <dd><a href={`mailto:${c.email}`} className="break-all">{c.email}</a></dd>
          <dt>Godziny pracy</dt>
          <dd>{c.hours}<br />w innych godzinach po wcześniejszym uzgodnieniu</dd>
          <dt>Dane</dt>
          <dd className="text-[15px] text-text-2">NIP {site.nip} · REGON {site.regon}</dd>
        </dl>
        <div className="flex flex-col items-start gap-6">
          <h2 className="font-serif text-[28px] md:text-[34px]">Konsultacja</h2>
          <p className="text-lg leading-relaxed text-text-2">
            Konsultacje odbywają się w kancelarii w Łowiczu lub telefonicznie. Wybierz wolny termin, a adwokat potwierdzi
            go e-mailem.
          </p>
          <ButtonLink href="/umow-konsultacje">Wybierz termin</ButtonLink>
          <UpperLink href={mapsUrl(c)}>Otwórz w Mapach Google</UpperLink>
        </div>
      </main>
    </>
  );
}
