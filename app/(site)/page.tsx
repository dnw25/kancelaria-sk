import { Suspense } from "react";
import { AreaTiles } from "@/components/AreaTiles";
import { Hero } from "@/components/Hero";
import { JsonLd, organizationLd } from "@/components/JsonLd";
import { LatestPosts } from "@/components/LatestPosts";
import { Reviews } from "@/components/Reviews";
import { LabelBar, UpperLink } from "@/components/ui";
import { getContact } from "@/lib/contact";

export default async function Start() {
  const c = await getContact();
  return (
    <>
      <JsonLd data={organizationLd(c)} />
      <Hero nextId="tresc" />
      <main id="tresc">
        <LabelBar label="Zakres spraw" href="/zakres-spraw" linkLabel="Zobacz wszystkie" />
        <AreaTiles headingLevel={3} />
        <Suspense>
          <LatestPosts label="Aktualności" limit={4} />
        </Suspense>
        {/* Review texts stay off until the adwokat confirms the bar rules allow them (client consent). */}
        <Reviews showTexts={false} />
        <div className="mx-auto grid max-w-page gap-14 px-5 py-16 md:grid-cols-2 md:gap-24 md:px-15 md:py-30">
          <section>
            <h2 className="mb-6 font-serif text-[32px] md:text-[40px]">O kancelarii</h2>
            <p className="mb-7 text-lg leading-[1.65] text-text-2 md:text-[19px]">
              Adwokat Kamil Skórski jest członkiem Izby Adwokackiej w Łodzi od 2016 roku. Prowadzi kancelarię osobiście
              i szczególnie zajmuje się sprawami rozwodowymi oraz karnymi.
            </p>
            <UpperLink href="/o-kancelarii">Więcej o kancelarii</UpperLink>
          </section>
          <section>
            <h2 className="mb-6 font-serif text-[32px] md:text-[40px]">Honorarium</h2>
            <p className="mb-7 text-lg leading-[1.65] text-text-2 md:text-[19px]">
              Konsultacje są płatne. Wynagrodzenie ustalamy indywidualnie, w zależności od rodzaju i stopnia
              skomplikowania sprawy.
            </p>
            <UpperLink href="/honorarium">Zasady wynagrodzenia</UpperLink>
          </section>
        </div>
      </main>
    </>
  );
}
