import { connection } from "next/server";
import { db, hasDb } from "@/lib/db";
import { PostTiles } from "./PostTiles";
import { LabelBar } from "./ui";

/** Latest posts row; renders nothing until there is something to show. */
export async function LatestPosts({ area, label, limit = 3 }: { area?: string; label: string; limit?: number }) {
  await connection();
  if (!hasDb()) return null;
  // A decoration on other pages: if the database fails, leave it out rather than break the page.
  const posts = await db()
    .publishedPosts({ type: area ? "notatka" : undefined, area, limit })
    .then((r) => r.posts)
    .catch((e) => (console.error("LatestPosts:", e), []));
  if (!posts.length) return null;
  return (
    <section>
      <LabelBar label={label} href={area ? `/aktualnosci?dziedzina=${area}` : "/aktualnosci"} />
      <PostTiles posts={posts} cols={area ? 2 : 3} />
    </section>
  );
}
