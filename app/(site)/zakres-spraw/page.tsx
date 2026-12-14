import type { Metadata } from "next";
import { AreaTiles } from "@/components/AreaTiles";
import { PageHead } from "@/components/Hero";

export const metadata: Metadata = {
  title: "Zakres spraw",
  description: "Prawo karne, rodzinne, cywilne, administracyjne i podatkowe oraz środki odwoławcze. Kancelaria adwokacka w Łowiczu.",
};

export default function ZakresSpraw() {
  return (
    <>
      <PageHead title="Zakres spraw" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        <p className="mx-auto max-w-page px-5 py-14 text-lg leading-relaxed md:px-15 md:py-20 md:text-[21px]">
          <span className="block max-w-190">
            Kancelaria prowadzi sprawy klientów z Łowicza, Łodzi i okolic, a także z całej Polski. Szczególnie zajmuję się
            sprawami rozwodowymi i karnymi.
          </span>
        </p>
        <AreaTiles />
      </main>
    </>
  );
}
