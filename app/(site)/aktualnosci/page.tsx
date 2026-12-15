import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHead } from "@/components/Hero";
import { NewsCards, NewsHeading } from "@/components/News";
import { UpperLink } from "@/components/ui";
import { db, hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Aktualności",
  description: "Co nowego w Kancelarii Adwokackiej adwokata Kamila Skórskiego w Łowiczu.",
};

const PER_PAGE = 10;

async function List({ searchParams }: { searchParams: PageProps<"/aktualnosci">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.strona) || 1);
  const { posts, total } = hasDb()
    ? await db().publishedPosts({ limit: PER_PAGE, offset: (page - 1) * PER_PAGE })
    : { posts: [], total: 0 };
  const href = (q: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `/aktualnosci${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <NewsHeading withLabel={false} />
      {posts.length === 0 ? <p className="text-lg text-text-2">Nie ma jeszcze wpisów.</p> : <NewsCards posts={posts} />}
      <div className="mt-16 flex justify-between">
        {page > 1 ? <UpperLink href={href({ strona: page - 1 })}>Nowsze wpisy</UpperLink> : <span />}
        {page * PER_PAGE < total && <UpperLink href={href({ strona: page + 1 })}>Starsze wpisy</UpperLink>}
      </div>
    </>
  );
}

export default function Aktualnosci(props: PageProps<"/aktualnosci">) {
  return (
    <>
      <PageHead title="Aktualności" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc" className="mx-auto max-w-page px-5 py-14 md:px-15 md:py-22">
        <Suspense fallback={<p className="text-text-3">Wczytywanie…</p>}>
          <List searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
  );
}
