import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { areas } from "@/content/areas";
import { db, hasDb } from "@/lib/db";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/zakres-spraw", ...areas.map((a) => `/zakres-spraw/${a.slug}`), "/o-kancelarii", "/honorarium", "/aktualnosci", "/opinie", "/kontakt", "/informacje-prawne", "/polityka-prywatnosci"];
  await connection(); // posts change at runtime
  const posts = hasDb() ? await db().publishedPosts({ limit: 1000 }).then((r) => r.posts, () => []) : [];
  return [
    ...paths.map((p) => ({ url: `${site.url}${p}` })),
    ...posts.map((p) => ({ url: `${site.url}/aktualnosci/${p.slug}`, lastModified: p.updated_at })),
  ];
}
