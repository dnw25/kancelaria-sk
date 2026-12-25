import { describe, expect, it } from "vitest";
import { formatDateLong, formatDateShort, formatPhone, formatSlot, formatTime, sierotki, telHref } from "@/lib/format";

describe("format", () => {
  const d = new Date("2026-12-14T08:30:00Z"); // 9:30 in Warsaw (CET)

  it("formats dates in Polish", () => {
    expect(formatDateLong(d)).toBe("14 grudnia 2026");
    expect(formatDateShort(d)).toBe("14.12.2026");
  });

  it("formats time in Warsaw, 24 h, including summer time", () => {
    expect(formatTime(d)).toBe("9:30");
    expect(formatTime(new Date("2027-07-01T16:05:00Z"))).toBe("18:05");
  });

  it("formats a slot with the weekday", () => {
    expect(formatSlot(new Date("2026-12-18T09:00:00Z"))).toBe("piątek, 18 grudnia 2026, 10:00");
  });

  it("formats phone numbers", () => {
    expect(formatPhone("601697802")).toBe("601 697 802");
    expect(formatPhone("+48 601-697-802")).toBe("601 697 802");
    expect(telHref("601 697 802")).toBe("tel:+48601697802");
  });

  it("binds one-letter words to the next word", () => {
    expect(sierotki("Sprawy w sądzie i u adwokata")).toBe("Sprawy w\u00A0sądzie i\u00A0u\u00A0adwokata");
    expect(sierotki("Z kancelarii")).toBe("Z\u00A0kancelarii");
    expect(sierotki("kawa latte")).toBe("kawa latte");
  });
});

import { ethicsHints, linkHref, slugify } from "@/lib/editor";

describe("editor helpers", () => {
  it("makes Polish slugs", () => {
    expect(slugify("Jak przygotować się do sprawy rozwodowej?")).toBe("jak-przygotowac-sie-do-sprawy-rozwodowej");
    expect(slugify("Zażółć gęślą jaźń")).toBe("zazolc-gesla-jazn");
  });
  it("flags risky words", () => {
    expect(ethicsHints("Gwarantujemy 100% skuteczności")).toEqual(["gwarant", "100%", "skuteczn"]);
    expect(ethicsHints("Alimenty na dziecko")).toEqual([]);
  });
  it("completes link addresses and refuses what is not one", () => {
    expect(linkHref(" www.gov.pl/sprawy ")).toBe("https://www.gov.pl/sprawy");
    expect(linkHref("http://isap.sejm.gov.pl")).toBe("http://isap.sejm.gov.pl");
    expect(linkHref("/kontakt")).toBe("/kontakt");
    expect(linkHref("biuro@example.com")).toBe("mailto:biuro@example.com");
    for (const bad of ["", "zobacz tutaj", "ustawa", "javascript:alert(1)"]) expect(linkHref(bad)).toBeNull();
  });
});
