import { getGoogleReviews } from "@/lib/reviews";
import { site } from "@/lib/site";
import { ReviewCarousel } from "./ReviewCarousel";
import { Stars } from "./Stars";

/** "Klienci o nas" on /opinie: the Google rating (automatic, refreshed daily) and Polish 4–5 star reviews. Hidden without the API key. */
export async function Reviews({ showTexts }: { showTexts: boolean }) {
  const g = await getGoogleReviews();
  if (!g) {
    return (
      <p className="mx-auto max-w-page px-5 py-16 text-lg md:px-15 md:py-24">
        Opinie o kancelarii można przeczytać w{" "}
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.name)}`} target="_blank" rel="noopener" className="underline">
          Google
        </a>
        .
      </p>
    );
  }
  const score = g.rating.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const btn = "inline-flex min-h-12 items-center justify-center px-6 text-[15px] uppercase tracking-[.03em]";
  return (
    <section className="mx-auto max-w-page px-5 py-16 md:px-15 md:py-24">
      <div className="text-center">
        <h2 className="font-serif text-[32px] font-semibold leading-tight text-green-dark md:text-[46px]">Klienci o nas</h2>
        <span aria-hidden className="mx-auto mt-6 block h-px w-24 bg-gold md:mt-8" />
      </div>
      <div className="mx-auto mt-12 grid max-w-215 items-center gap-8 rounded-lg border border-rule bg-tint-2 p-8 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-10 md:p-10">
        <div className="flex flex-col items-center gap-3 md:border-r md:border-rule md:pr-10">
          <span className="font-serif text-[56px] leading-none text-green-dark">{score}</span>
          <Stars rating={g.rating} className="text-[26px]" />
        </div>
        <p className="text-center text-lg leading-relaxed text-text-2 md:text-left">
          Średnia ocena kancelarii w Google
          <br />
          na podstawie <span className="font-semibold text-ink">{g.count} opinii</span> klientów.
        </p>
        <div className="flex flex-col gap-3">
          {g.url && (
            <a href={g.url} target="_blank" rel="noopener" className={`${btn} border border-green text-green hover:bg-green hover:text-white`}>
              Zobacz opinie
            </a>
          )}
          <a href={g.writeUrl} target="_blank" rel="noopener" className={`${btn} bg-green text-white hover:bg-green-dark hover:text-white`}>
            Wystaw opinię
          </a>
        </div>
      </div>
      {showTexts && g.reviews.length > 0 && <ReviewCarousel reviews={g.reviews} />}
    </section>
  );
}
