export const site = {
  name: "Kancelaria Adwokacka Adwokat Kamil Skórski",
  firm: "Kancelaria Adwokacka",
  person: "Adwokat Kamil Skórski",
  street: "ul. Zduńska 31 A",
  city: "99-400 Łowicz",
  phone: "601 697 802",
  email: "kamilzbigniewskorski@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kancelaria.lowicz.pl",
  hours: "pn–pt 9:30–18:00",
  nip: "8341782982",
  regon: "364949452",
  /** Official "Adwokatura Polska" sign, cut unchanged from the Księga Znaku (p. 7, white negative) for the green hero. */
  adwokaturaLogo: "/adwokatura-polska.svg",
};

export const nav = [
  { href: "/zakres-spraw", label: "Zakres spraw" },
  { href: "/o-kancelarii", label: "O kancelarii" },
  { href: "/honorarium", label: "Honorarium" },
  { href: "/aktualnosci", label: "Aktualności" },
  { href: "/opinie", label: "Opinie" },
  { href: "/kontakt", label: "Kontakt" },
];
