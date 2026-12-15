import { getGoogleReviews } from "@/lib/reviews";
import { ReviewCarousel } from "./ReviewCarousel";
import { Stars } from "./Stars";

/** "1 opinia", "3 opinie", "35 opinii". */
export const opinions = (n: number) =>
  n === 1 ? "1 opinia" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? `${n} opinie` : `${n} opinii`;

/** "Klienci o nas": the Google rating (automatic, refreshed daily) and Polish 4–5 star reviews. Hidden without the API key. */
export async function Reviews({ showTexts }: { showTexts: boolean }) {
  const g = await getGoogleReviews();
  if (!g) return null;
  return (
    <section className="mx-auto max-w-page px-5 py-16 text-center md:px-15 md:py-24">
      <p className="mb-2 text-lg text-text-2">Opinie</p>
      <h2 className="font-serif text-[32px] font-semibold leading-tight text-green-dark md:text-[46px]">Klienci o nas</h2>
      <span aria-hidden className="mx-auto mt-6 block h-px w-24 bg-gold md:mt-8" />
      <p className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-lg">
        <span className="font-semibold">{g.rating.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        <Stars rating={g.rating} />
        <span className="text-text-2">{opinions(g.count)} w Google</span>
      </p>
      {showTexts && g.reviews.length > 0 && <ReviewCarousel reviews={g.reviews} />}
      {g.url && (
        <a href={g.url} className="mt-10 inline-block text-[15px] uppercase tracking-[.03em]" target="_blank" rel="noopener">
          Zobacz wszystkie opinie w Google
        </a>
      )}
    </section>
  );
}
