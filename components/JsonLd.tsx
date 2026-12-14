import { site } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  name: site.name,
  url: site.url,
  telephone: "+48601697802",
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Zduńska 31 A",
    postalCode: "99-400",
    addressLocality: "Łowicz",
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
};
