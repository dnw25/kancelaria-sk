import type { Contact } from "@/lib/contact";
import { site } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Schema.org data for Start, built from the contact details the adwokat keeps in the panel. */
export const organizationLd = (c: Contact) => ({
  "@context": "https://schema.org",
  "@type": "LegalService",
  name: site.name,
  url: site.url,
  telephone: `+48${c.phone.replace(/\D/g, "").slice(-9)}`,
  email: c.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: c.street.replace(/^ul\.\s*/, ""),
    postalCode: c.city.match(/\d{2}-\d{3}/)?.[0],
    addressLocality: c.city.replace(/\d{2}-\d{3}\s*/, ""),
    addressCountry: "PL",
  },
  geo: { "@type": "GeoCoordinates", latitude: 52.104, longitude: 19.947 },
  openingHours: "Mo-Fr 09:30-18:00",
  areaServed: ["Łowicz", "Łódź", "Polska"],
  taxID: site.nip,
  employee: {
    "@type": "Person",
    name: "Kamil Skórski",
    jobTitle: "adwokat",
    memberOf: { "@type": "Organization", name: "Izba Adwokacka w Łodzi" },
  },
});
