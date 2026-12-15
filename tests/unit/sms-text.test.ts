import { expect, it } from "vitest";
import { adwokatSmsText } from "@/lib/booking";
import { plainText } from "@/lib/sms";

const office = { id: 1, slug: "kancelaria", name: "W kancelarii, Łowicz", duration_min: 60, buffer_min: 15, mode: "office" as const };

it("fits one 160-character SMS part, also with a long name", () => {
  const text = adwokatSmsText({ starts_at: "2026-12-16T13:00:00Z", name: "Anna Kowalska" }, office);
  expect(text).toBe("Nowa prosba o konsultacje: 16.12 14:00, w kancelarii. Anna Kowalska. Panel: https://kancelaria.lowicz.pl/admin");
  const long = adwokatSmsText({ starts_at: "2026-12-16T13:00:00Z", name: "Ż".repeat(120) }, office);
  expect(plainText(long).length).toBeLessThanOrEqual(160);
  expect(long.endsWith("/admin")).toBe(true);
});
