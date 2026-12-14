import type { MetadataRoute } from "next";
import { areas } from "@/content/areas";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/zakres-spraw", ...areas.map((a) => `/zakres-spraw/${a.slug}`), "/o-kancelarii", "/honorarium", "/kontakt", "/informacje-prawne", "/polityka-prywatnosci"];
  return paths.map((p) => ({ url: `${site.url}${p}` }));
}
