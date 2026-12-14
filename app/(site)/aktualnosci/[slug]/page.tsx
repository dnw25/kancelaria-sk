import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHead } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { PostBody } from "@/components/PostBody";
import { postMeta } from "@/components/PostTiles";
import { ButtonLink, Callout } from "@/components/ui";
import { db, hasDb } from "@/lib/db";
import { formatDateLong } from "@/lib/format";
import { site } from "@/lib/site";

async function load(slug: string) {
  await connection();
  return hasDb() ? db().publishedPostBySlug(decodeURIComponent(slug)) : null;
}

export async function generateMetadata({ params }: PageProps<"/aktualnosci/[slug]">): Promise<Metadata> {
  const post = await load((await params).slug);
  return post ? { title: post.title, description: post.excerpt || undefined } : { title: "Nie znaleziono wpisu" };
}

async function Article({ params }: { params: PageProps<"/aktualnosci/[slug]">["params"] }) {
  const post = await load((await params).slug);
  if (!post) notFound();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.published_at,
          dateModified: post.updated_at,
          author: { "@type": "Person", name: "Kamil Skórski", jobTitle: "adwokat" },
          url: `${site.url}/aktualnosci/${post.slug}`,
        }}
      />
      <PageHead title={post.title} crumbs={[{ href: "/", label: "Start" }, { href: "/aktualnosci", label: "Aktualności i notatki" }]} />
      <main id="tresc" className="mx-auto max-w-page px-5 py-12 md:px-15 md:py-18">
        <div className="max-w-measure">
          <p className="mb-8 text-[15px] text-text-3">{postMeta(post)}</p>
          <div className="prose-post text-lg leading-[1.7] text-text-2">
            <PostBody json={post.body_json} />
          </div>
          {post.type === "notatka" && post.legal_state_date && (
            <p className="mt-10 text-[15px] text-text-3">Stan prawny na dzień: {formatDateLong(new Date(`${post.legal_state_date}T12:00:00Z`))}</p>
          )}
          <div className="mt-6">
            <Callout>Wpis ma charakter informacyjny i nie stanowi porady prawnej.</Callout>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-6">
            <ButtonLink href="/umow-konsultacje">Umów konsultację</ButtonLink>
            <Link href="/aktualnosci">Wszystkie wpisy</Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default function PostPage(props: PageProps<"/aktualnosci/[slug]">) {
  return (
    <Suspense>
      <Article params={props.params} />
    </Suspense>
  );
}
