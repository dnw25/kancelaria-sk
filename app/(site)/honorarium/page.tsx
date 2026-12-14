import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { Prose } from "@/components/Prose";
import { Callout } from "@/components/ui";

export const metadata: Metadata = {
  title: "Honorarium",
  description: "Konsultacje są płatne. Wynagrodzenie adwokata ustalane jest indywidualnie, godzinowo lub ryczałtowo.",
};

export default function Honorarium() {
  return (
    <>
      <PageHead title="Honorarium" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        <Prose>
          <p>
            Konsultacje są płatne. Koszt ustalany jest indywidualnie, w zależności od sprawy.
          </p>
          <p>
            Wynagrodzenie za prowadzenie sprawy ustalamy indywidualnie, jako stawkę godzinową lub ryczałt. Zależy ono od
            rodzaju i stopnia skomplikowania sprawy, nakładu pracy oraz przewidywanej liczby rozpraw.
          </p>
          <p>
            W sprawach sądowych wysokość wynagrodzenia uwzględnia Rozporządzenie Ministra Sprawiedliwości z dnia
            22 października 2015 r. w sprawie opłat za czynności adwokackie.
          </p>
          <Callout>
            Opłaty sądowe i skarbowe oraz koszty dojazdu poza siedzibę kancelarii nie są wliczone w honorarium.
          </Callout>
        </Prose>
      </main>
    </>
  );
}
