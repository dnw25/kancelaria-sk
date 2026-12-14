import { notFound } from "next/navigation";
import { PageHead } from "@/components/Hero";
import { Button, ButtonLink, Callout, Field, LabelBar, Tile, UpperLink } from "@/components/ui";

export const metadata = { title: "Styleguide", robots: { index: false } };

/** Dev-only component gallery (implementation plan, Phase 1). */
export default function Styleguide() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <PageHead title="Prawo rodzinne i opiekuńcze" crumbs={[{ href: "/", label: "Start" }, { href: "/zakres-spraw", label: "Zakres spraw" }]} />
      <main id="tresc">
        <LabelBar label="Zakres spraw" href="/zakres-spraw" linkLabel="Zobacz wszystkie" />
        <div className="grid md:grid-cols-3">
          <Tile title="Prawo karne" href="/zakres-spraw/prawo-karne" linkLabel="Więcej" tone={1}>
            Obrona podejrzanych i oskarżonych, reprezentacja pokrzywdzonych, apelacje i kasacje.
          </Tile>
          <Tile title="Prawo rodzinne" href="/zakres-spraw/prawo-rodzinne" linkLabel="Więcej" tone={2}>
            Rozwody, separacja, alimenty, władza rodzicielska i kontakty z dzieckiem.
          </Tile>
          <Tile title="Konsultacja" href="/umow-konsultacje" linkLabel="Wybierz termin" tone="green">
            W kancelarii w Łowiczu lub telefonicznie. Wybierz wolny termin, a adwokat potwierdzi go e-mailem.
          </Tile>
        </div>
        <LabelBar label="Bez linku" />
        <div className="mx-auto flex max-w-page flex-col gap-10 px-5 py-16 md:px-15">
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/umow-konsultacje">Wybierz termin</ButtonLink>
            <Button variant="secondary">Edytuj</Button>
            <Button disabled>Wyłączony</Button>
            <UpperLink href="/o-kancelarii">Więcej o kancelarii</UpperLink>
          </div>
          <div className="grid max-w-md gap-6">
            <Field id="sg-name" label="Imię i nazwisko" autoComplete="name" />
            <Field id="sg-email" label="E-mail" type="email" error="Podaj poprawny adres e-mail." defaultValue="jan@" />
          </div>
          <Callout>Informacje na tej stronie mają charakter ogólny i nie stanowią porady prawnej.</Callout>
        </div>
      </main>
    </>
  );
}
