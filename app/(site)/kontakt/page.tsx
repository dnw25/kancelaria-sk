import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { ButtonLink, UpperLink } from "@/components/ui";
import { telHref } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kancelaria Adwokacka, ul. Zduńska 31 A, 99-400 Łowicz. Tel. 601 697 802, pn–pt 9:30–18:00.",
};

export default function Kontakt() {
  return (
    <>
      <PageHead title="Kontakt" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc" className="mx-auto grid max-w-page gap-14 px-5 py-14 md:grid-cols-2 md:gap-24 md:px-15 md:py-22">
        <dl className="text-lg [&_dd]:mb-6 [&_dt]:mb-1 [&_dt]:text-[15px] [&_dt]:text-text-3">
          <dt>Adres</dt>
          <dd>{site.street}<br />{site.city}</dd>
          <dt>Telefon</dt>
          <dd><a href={telHref(site.phone)} className="font-serif text-[26px] text-ink">{site.phone}</a></dd>
          <dt>E-mail</dt>
          <dd><a href={`mailto:${site.email}`} className="break-all">{site.email}</a></dd>
          <dt>Godziny pracy</dt>
          <dd>poniedziałek–piątek, 9:30–18:00<br />w innych godzinach po wcześniejszym uzgodnieniu</dd>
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
          <UpperLink href={site.mapsUrl}>Otwórz w Mapach Google</UpperLink>
        </div>
      </main>
    </>
  );
}
