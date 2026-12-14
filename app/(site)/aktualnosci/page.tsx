import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHead } from "@/components/Hero";
import { postMeta } from "@/components/PostTiles";
import { UpperLink } from "@/components/ui";
import { areas } from "@/content/areas";
import { db, hasDb } from "@/lib/db";
import type { PostType } from "@/lib/db/types";

export const metadata: Metadata = {
  title: "Aktualności i notatki",
  description: "Informacje z kancelarii i notatki prawne adwokata Kamila Skórskiego.",
};

const PER_PAGE = 10;
const FILTERS: { key: string; label: string; type?: PostType }[] = [
  { key: "", label: "Wszystkie" },
  { key: "aktualnosci", label: "Aktualności", type: "aktualnosc" },
  { key: "notatki", label: "Notatki", type: "notatka" },
];

async function List({ searchParams }: { searchParams: PageProps<"/aktualnosci">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.key === sp.typ) ?? FILTERS[0];
  const area = areas.find((a) => a.slug === sp.dziedzina);
  const page = Math.max(1, Number(sp.strona) || 1);
  const { posts, total } = hasDb()
    ? await db().publishedPosts({ type: area ? "notatka" : filter.type, area: area?.slug, limit: PER_PAGE, offset: (page - 1) * PER_PAGE })
    : { posts: [], total: 0 };
  const href = (q: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `/aktualnosci${params.size ? `?${params}` : ""}`;
  };
  const tab = "inline-flex min-h-11 items-center border-b-2 px-1 text-[15px] uppercase tracking-[.03em]";

  return (
    <>
      <nav aria-label="Rodzaj wpisów" className="mb-4 flex flex-wrap gap-x-6">
        {FILTERS.map((f) => {
          const current = f === filter && !area;
          return (
            <Link key={f.key} href={href({ typ: f.key })} aria-current={current ? "page" : undefined} className={`${tab} ${current ? "border-green text-green-dark" : "border-transparent text-text-2"}`}>
              {f.label}
            </Link>
          );
        })}
      </nav>
      <nav aria-label="Notatki według dziedziny" className="mb-10 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
        {areas.map((a) => (
          <Link key={a.slug} href={href({ dziedzina: a.slug })} aria-current={area === a ? "page" : undefined} className={area === a ? "font-semibold text-green-dark underline underline-offset-4" : ""}>
            {a.title}
          </Link>
        ))}
      </nav>
      {posts.length === 0 ? (
        <p className="text-lg text-text-2">Nie ma jeszcze wpisów w tej kategorii.</p>
      ) : (
        <ul>
          {posts.map((p) => (
            <li key={p.id} className="border-t border-rule py-8 last:border-b">
              <article>
                <p className="mb-2 text-[15px] text-text-3">{postMeta(p)}</p>
                <h2 className="mb-3 font-serif text-[26px] leading-tight md:text-[30px]">
                  <Link href={`/aktualnosci/${p.slug}`} className="text-ink hover:text-green">{p.title}</Link>
                </h2>
                {p.excerpt && <p className="max-w-measure text-lg leading-relaxed text-text-2">{p.excerpt}</p>}
              </article>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10 flex justify-between">
        {page > 1 ? <UpperLink href={href({ typ: filter.key, dziedzina: area?.slug, strona: page - 1 })}>Nowsze wpisy</UpperLink> : <span />}
        {page * PER_PAGE < total && <UpperLink href={href({ typ: filter.key, dziedzina: area?.slug, strona: page + 1 })}>Starsze wpisy</UpperLink>}
      </div>
    </>
  );
}

export default function Aktualnosci(props: PageProps<"/aktualnosci">) {
  return (
    <>
      <PageHead title="Aktualności i notatki" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc" className="mx-auto max-w-page px-5 py-12 md:px-15 md:py-18">
        <Suspense fallback={<p className="text-text-3">Wczytywanie…</p>}>
          <List searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
  );
}
