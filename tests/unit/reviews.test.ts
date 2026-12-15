import { expect, it } from "vitest";
import { pickReviews } from "@/lib/reviews";

it("keeps only Polish reviews of 4 or 5 stars", () => {
  const r = (rating: number, languageCode: string, text = "Tekst") => ({
    rating,
    publishTime: "2026-11-30T10:00:00Z",
    originalText: { text, languageCode },
    authorAttribution: { displayName: "Anna" },
  });
  const picked = pickReviews({ reviews: [r(5, "pl"), r(4, "pl"), r(3, "pl"), r(5, "en"), r(5, "pl", " ")] });
  expect(picked).toEqual([
    { author: "Anna", date: "2026-11-30", rating: 5, text: "Tekst" },
    { author: "Anna", date: "2026-11-30", rating: 4, text: "Tekst" },
  ]);
});
