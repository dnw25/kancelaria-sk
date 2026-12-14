import { areas } from "@/content/areas";
import type { Post } from "@/lib/db/types";
import { formatDateLong } from "@/lib/format";
import { Tile } from "./ui";

export function postMeta(p: Post): string {
  const date = p.published_at ? formatDateLong(new Date(p.published_at)) : "";
  const area = areas.find((a) => a.slug === p.area)?.title.toLowerCase();
  const kind = p.type === "notatka" ? `Notatka${area ? `, ${area}` : ""}` : "Aktualności";
  return `${date} · ${kind}`;
}

const tones = [1, 2, 3] as const;

/** Posts as a row of tiles (Start, area pages). */
export function PostTiles({ posts, cols = 3 }: { posts: Post[]; cols?: 2 | 3 }) {
  return (
    <div className={`grid md:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>
      {posts.map((p, i) => (
        <Tile key={p.id} as="article" headingLevel={3} title={p.title} href={`/aktualnosci/${p.slug}`} linkLabel="Czytaj" tone={tones[i % 3]}>
          <p className="mb-2 text-[15px] text-text-3">{postMeta(p)}</p>
          {p.excerpt}
        </Tile>
      ))}
    </div>
  );
}
