import { connection } from "next/server";
import { db, hasDb } from "@/lib/db";
import { PostTiles } from "./PostTiles";
import { NewsCards, NewsHeading } from "./News";
import { LabelBar, UpperLink } from "./ui";

/** Latest posts: the news section on Start, a row of notes on an area page; renders nothing until there is something to show. */
export async function LatestPosts({ area, label, limit = 3 }: { area?: string; label: string; limit?: number }) {
  await connection();
  if (!hasDb()) return null;
  // A decoration on other pages: if the database fails, leave it out rather than break the page.
  const posts = await db()
    .publishedPosts({ type: area ? "notatka" : undefined, area, limit })
    .then((r) => r.posts)
    .catch((e) => (console.error("LatestPosts:", e), []));
  if (!posts.length) return null;
  if (!area) {
    return (
      <section className="bg-tint-2">
        <div className="mx-auto max-w-page px-5 py-16 md:px-15 md:py-24">
          <NewsHeading />
          <NewsCards posts={posts} />
          <div className="mt-14">
            <UpperLink href="/aktualnosci">Wszystkie aktualności</UpperLink>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section>
      <LabelBar label={label} href="/aktualnosci" />
      <PostTiles posts={posts} cols={2} />
    </section>
  );
}
