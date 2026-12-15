"use client";

import { useRef, useState } from "react";
import type { Review } from "@/lib/reviews";
import { Stars } from "./Stars";

/** Review cards in a row that scrolls sideways (swipe on phones), with a dot per card. */
export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const cards = () => Array.from(row.current?.children ?? []) as HTMLElement[];
  const onScroll = () => {
    const el = row.current!;
    const i = cards().findIndex((c) => c.offsetLeft - el.offsetLeft >= el.scrollLeft - 4);
    setCurrent(Math.max(0, i));
  };
  return (
    <div className="mt-12 text-left">
      <div ref={row} onScroll={onScroll} className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [scrollbar-width:none]">
        {reviews.map((r, i) => (
          <figure key={i} className="flex w-[85%] shrink-0 snap-start flex-col rounded-lg border border-rule bg-white p-7 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
            <figcaption>
              <span className="block font-semibold">{r.author}</span>
              <span className="text-[15px] text-text-3">{r.date.split("-").reverse().join(".")} · opinia z Google</span>
            </figcaption>
            <p className="mt-2 text-lg"><Stars rating={r.rating} /></p>
            <blockquote className="mt-4 line-clamp-6 leading-relaxed text-text-2">{r.text}</blockquote>
          </figure>
        ))}
      </div>
      {reviews.length > 1 && (
        <div className="mt-6 flex justify-center gap-1">
          {reviews.map((r, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Opinia ${i + 1} z ${reviews.length}`}
              aria-current={i === current}
              onClick={() => cards()[i]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" })}
              className="flex h-8 w-8 cursor-pointer items-center justify-center"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${i === current ? "bg-green-dark" : "bg-rule"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
