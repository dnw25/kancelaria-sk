import { cacheLife } from "next/cache";

export type Review = { author: string; date: string; rating: number; text: string };
export type GoogleReviews = { rating: number; count: number; url: string; writeUrl: string; reviews: Review[] };

type PlaceReview = {
  rating?: number;
  publishTime?: string;
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: { displayName?: string };
};
type Place = { rating?: number; userRatingCount?: number; googleMapsUri?: string; reviews?: PlaceReview[] };

/** Polish reviews of 4 or 5 stars only; Google sends at most five. */
export function pickReviews(place: Place): Review[] {
  return (place.reviews ?? [])
    .filter((r) => (r.rating ?? 0) >= 4 && r.originalText?.languageCode === "pl" && r.originalText.text?.trim())
    .map((r) => ({
      author: r.authorAttribution?.displayName ?? "Klient",
      date: (r.publishTime ?? "").slice(0, 10),
      rating: r.rating!,
      text: r.originalText!.text!.trim(),
    }));
}

/**
 * Rating, count and reviews from the Google Places API (New), refreshed once a day.
 * Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID; without them, or if Google fails, returns null and the section stays hidden.
 */
export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  "use cache";
  cacheLife("days");
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=pl`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews" },
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const place = (await res.json()) as Place;
    if (!place.rating || !place.userRatingCount) return null;
    return {
      rating: place.rating,
      count: place.userRatingCount,
      url: place.googleMapsUri ?? "",
      writeUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(id)}`,
      reviews: pickReviews(place),
    };
  } catch (e) {
    console.error("Google reviews not loaded:", e);
    return null;
  }
}
