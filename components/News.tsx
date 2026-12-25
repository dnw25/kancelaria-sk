import Link from "next/link";
import { areas } from "@/content/areas";
import type { Post } from "@/lib/db/types";
import { linkCardImage } from "@/lib/editor";
import { formatDateLong } from "@/lib/format";

/** "Co nowego w naszej kancelarii?" with a thin gold rule; the small "Aktualności" line only where no page title says it. */
export function NewsHeading({ withLabel = true }: { withLabel?: boolean }) {
  return (
    <div className="mb-12 md:mb-16">
      {withLabel && <p className="mb-2 text-lg text-text-2">Aktualności</p>}
      <h2 className="font-serif text-[32px] font-semibold leading-tight text-green-dark md:text-[46px]">Co nowego w naszej kancelarii?</h2>
      <span aria-hidden className="mt-6 block h-px w-36 bg-gold md:mt-8" />
    </div>
  );
}

const kind = (p: Post) => {
  const area = areas.find((a) => a.slug === p.area)?.title;
  return p.type === "notatka" ? `Notatka prawna${area ? ` · ${area}` : ""}` : "Aktualność";
};

const CalendarIcon = () => (
  <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="2" y="3" width="12" height="11" rx="1" />
    <path d="M2 6.5h12M5 1.5v3M11 1.5v3" />
  </svg>
);

/** Posts as cards: photo (its own, or else the one from a linked page), type tag, title, date, short description. */
export function NewsCards({ posts }: { posts: Post[] }) {
  return (
    <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
      {posts.map((p) => {
        const image = p.image_url ?? linkCardImage(p.body_json);
        return (
        <article key={p.id} className={image ? "grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}>
          {image && (
            <Link href={`/aktualnosci/${p.slug}`} tabIndex={-1} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- photos come from Supabase Storage */}
              <img src={image} alt="" loading="lazy" className={`w-full rounded-lg object-cover ${p.image_url ? "aspect-[4/5] max-sm:aspect-[16/10]" : "aspect-[16/10]"}`} />
            </Link>
          )}
          <div>
            <p className="mb-3 inline-block rounded-sm bg-green-bar px-2.5 py-1 text-[13px] text-green-dark">{kind(p)}</p>
            <h3 className="text-xl font-semibold leading-snug md:text-[22px]">
              <Link href={`/aktualnosci/${p.slug}`} className="text-green-dark hover:text-green">{p.title}</Link>
            </h3>
            {p.published_at && (
              <p className="mt-3 flex items-center gap-2 text-[15px] text-text-3">
                <CalendarIcon />
                <time dateTime={p.published_at}>{formatDateLong(new Date(p.published_at))}</time>
              </p>
            )}
            {p.excerpt && <p className="mt-5 text-lg leading-relaxed text-text-2">{p.excerpt}</p>}
          </div>
        </article>
        );
      })}
    </div>
  );
}
