import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "O kancelarii",
  description: "Adwokat Kamil Skórski, członek Izby Adwokackiej w Łodzi od 2016 roku. Kancelaria adwokacka w Łowiczu.",
};

export default function OKancelarii() {
  return (
    <>
      <PageHead title="O kancelarii" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        <Prose>
          <p className="text-lg text-ink md:text-[21px]">
            Adwokat Kamil Skórski prowadzi kancelarię adwokacką w Łowiczu. Jest członkiem Izby Adwokackiej w Łodzi i od
            2016 roku jest wpisany na listę adwokatów. Szczególnie zajmuje się sprawami rozwodowymi i karnymi.
            Reprezentuje klientów z Łowicza, Łodzi i okolic, a także z całej Polski.
          </p>
          <dl className="mt-10">
            <dt>Samorząd zawodowy</dt>
            <dd>Izba Adwokacka w Łodzi</dd>
            <dt>Na liście adwokatów od</dt>
            <dd>16.05.2016</dd>
            <dt>Forma działalności</dt>
            <dd>indywidualna kancelaria adwokacka</dd>
          </dl>
          <h2>Zasady współpracy</h2>
          <p>
            <strong className="text-ink">Tajemnica adwokacka.</strong> Wszystko, czego adwokat dowiaduje się w związku ze sprawą,
            objęte jest tajemnicą zawodową. Obowiązuje ona także po zakończeniu sprawy.
          </p>
          <p>
            <strong className="text-ink">Konflikt interesów.</strong> Przed konsultacją adwokat sprawdza, czy nie reprezentuje
            drugiej strony. Dlatego termin konsultacji jest potwierdzany po zgłoszeniu.
          </p>
          <p>
            <strong className="text-ink">Jasne wynagrodzenie.</strong> Wysokość honorarium ustalamy przed podjęciem
            sprawy, na piśmie. Zasady opisuje strona <a href="/honorarium">Honorarium</a>.
          </p>
        </Prose>
      </main>
    </>
  );
}
