import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHead } from "@/components/Hero";
import { LatestPosts } from "@/components/LatestPosts";
import { ButtonLink } from "@/components/ui";
import { areas, getArea } from "@/content/areas";
import { telHref } from "@/lib/format";
import { getContact } from "@/lib/contact";

export function generateStaticParams() {
  return areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/zakres-spraw/[slug]">): Promise<Metadata> {
  const area = getArea((await params).slug);
  return area ? { title: area.title, description: area.summary } : {};
}

async function Area({ params }: { params: PageProps<"/zakres-spraw/[slug]">["params"] }) {
  const area = getArea((await params).slug);
  if (!area) notFound();
  const c = await getContact();
  return (
    <>
      <PageHead title={area.title} crumbs={[{ href: "/", label: "Start" }, { href: "/zakres-spraw", label: "Zakres spraw" }]} />
      <div className="flex flex-wrap">
        <main id="tresc" className="min-w-0 flex-[999_1_620px] px-5 py-14 md:px-15 md:pt-22 md:pb-30">
          <div className="max-w-190">
            <p className="mb-16 text-lg leading-relaxed md:text-[21px]">{area.lead}</p>
            <h2 className="mb-4 font-serif text-[28px] md:text-[34px]">W jakich sprawach pomagam</h2>
            <ul className="mb-18 grid gap-x-10 sm:grid-cols-2">
              {area.items.map((item) => (
                <li key={item} className="border-b border-rule py-3.5 text-lg leading-snug">{item}</li>
              ))}
            </ul>
            <h2 className="mb-5 font-serif text-[28px] md:text-[34px]">Jak wygląda współpraca</h2>
            <p className="mb-4 text-lg leading-[1.65] text-text-2">
              Na płatnej konsultacji omawiamy sprawę i dokumenty. Jeśli zdecyduje się Pan lub Pani na współpracę,
              podpisujemy pełnomocnictwo i ustalamy wynagrodzenie. O każdym etapie sprawy informuję na bieżąco.
            </p>
            <p className="mt-10 text-[15px] leading-relaxed text-text-3">
              Informacje na tej stronie mają charakter ogólny i nie stanowią porady prawnej.
            </p>
          </div>
        </main>
        <aside className="min-w-0 flex-[1_1_360px] bg-tint-1 px-5 py-14 md:max-w-110 md:px-12 md:pt-22 md:pb-30">
          <h2 className="mb-3.5 font-serif text-[30px]">Konsultacja</h2>
          <p className="mb-7 text-[17px] leading-relaxed text-text-2">W kancelarii w Łowiczu lub telefonicznie. Konsultacje są płatne.</p>
          <ButtonLink href="/umow-konsultacje" className="w-full">Wybierz termin</ButtonLink>
          <p className="mt-7 mb-1 text-[15px] text-text-3">Telefon</p>
          <a href={telHref(c.phone)} className="font-serif text-[26px] text-ink">{c.phone}</a>
          <p className="mt-1 mb-12 text-[15px] text-text-3">{c.hours}</p>
          <h2 className="mb-3 text-[15px] text-text-3">Inne dziedziny</h2>
          <nav aria-label="Inne dziedziny" className="flex flex-col gap-2.5 text-lg">
            {areas.filter((a) => a.slug !== area.slug).map((a) => (
              <Link key={a.slug} href={`/zakres-spraw/${a.slug}`}>{a.title}</Link>
            ))}
          </nav>
        </aside>
      </div>
      <Suspense>
        <LatestPosts area={area.slug} label={`Notatki: ${area.short.toLowerCase()}`} limit={4} />
      </Suspense>
    </>
  );
}

// Inside Suspense so that refreshing the contact details can re-render the page for any address, as on /aktualnosci/[slug].
export default function AreaPage(props: PageProps<"/zakres-spraw/[slug]">) {
  return (
    <Suspense>
      <Area params={props.params} />
    </Suspense>
  );
}
