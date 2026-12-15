import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { Prose } from "@/components/Prose";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Informacje prawne" };

// TODO(before launch): add the OC insurer (name and address) once the adwokat supplies it.
export default async function InformacjePrawne() {
  const c = await getContact();
  return (
    <>
      <PageHead title="Informacje prawne" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        <Prose>
          <dl>
            <dt>Usługodawca</dt>
            <dd>{site.name}</dd>
            <dt>Adres</dt>
            <dd>{c.street}, {c.city}</dd>
            <dt>Kontakt</dt>
            <dd>tel. {c.phone}, e-mail {c.email}</dd>
            <dt>NIP / REGON</dt>
            <dd>{site.nip} / {site.regon}</dd>
            <dt>Tytuł zawodowy</dt>
            <dd>adwokat, tytuł uzyskany w Rzeczypospolitej Polskiej</dd>
            <dt>Samorząd zawodowy</dt>
            <dd>Okręgowa Rada Adwokacka w Łodzi, Naczelna Rada Adwokacka</dd>
          </dl>
          <h2>Zasady wykonywania zawodu</h2>
          <ul>
            <li>Ustawa z dnia 26 maja 1982 r. Prawo o adwokaturze</li>
            <li>Zbiór Zasad Etyki Adwokackiej i Godności Zawodu (Kodeks Etyki Adwokackiej)</li>
          </ul>
          <p>
            Teksty obu aktów są dostępne na stronie <a href="https://www.adwokatura.pl">Naczelnej Rady Adwokackiej</a>.
          </p>
        </Prose>
      </main>
    </>
  );
}
