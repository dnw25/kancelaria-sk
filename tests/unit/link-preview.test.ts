import { describe, expect, it } from "vitest";
import { linkCardImage } from "@/lib/editor";
import { fetchLinkPreview, isInternal, readPreviewTags } from "@/lib/link-preview";

describe("link preview", () => {
  it("reads the sharing tags in any attribute order", () => {
    const html = `<title>Inny</title><meta content="Obowi&#261;zek op&#x142;acania &amp; ZUS" property="og:title"><meta property='og:image' content='/zus.jpg?a=1&amp;b=2' />`;
    expect(readPreviewTags(html)).toEqual({ title: "Obowiązek opłacania & ZUS", image: "/zus.jpg?a=1&b=2" });
  });
  it("falls back to the page title", () => {
    expect(readPreviewTags("<title>\n Ustawa </title>")).toEqual({ title: "Ustawa", image: "" });
  });
  it("never opens addresses inside the hosting network", async () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "192.168.0.1", "::1", "fd12::1", "::ffff:127.0.0.1"]) expect(isInternal(ip)).toBe(true);
    for (const ip of ["8.8.8.8", "2606:4700::1111"]) expect(isInternal(ip)).toBe(false);
    await expect(fetchLinkPreview("http://127.0.0.1:1/")).rejects.toThrow("internal address");
  });
  it("finds the picture for the news list", () => {
    expect(linkCardImage({ type: "doc", content: [{ type: "paragraph" }, { type: "linkCard", attrs: { image: "/a.jpg" } }] })).toBe("/a.jpg");
    expect(linkCardImage({})).toBeNull();
  });
});
