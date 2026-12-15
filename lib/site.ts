export const site = {
  name: "Kancelaria Adwokacka Adwokat Kamil Skórski",
  firm: "Kancelaria Adwokacka",
  person: "Adwokat Kamil Skórski",
  street: "ul. Zduńska 31 A",
  city: "99-400 Łowicz",
  phone: "601 697 802",
  email: "kamilzbigniewskorski@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kancelaria.lowicz.pl",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Zdu%C5%84ska+31A%2C+99-400+%C5%81owicz",
  hours: "pn–pt 9:30–18:00",
  nip: "8341782982",
  regon: "364949452",
  /** Official "Adwokatura Polska" sign from the Księga Znaku (sublicence via ORA Łódź), white version for the green hero. Null until the file is in /public. */
  adwokaturaLogo: "/adwokatura-polska.svg" as string | null,
};

export const nav = [
  { href: "/zakres-spraw", label: "Zakres spraw" },
  { href: "/o-kancelarii", label: "O kancelarii" },
  { href: "/honorarium", label: "Honorarium" },
  { href: "/aktualnosci", label: "Aktualności i notatki" },
  { href: "/kontakt", label: "Kontakt" },
];
