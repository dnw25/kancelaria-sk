export type Area = {
  slug: string;
  title: string;
  short: string; // tile title on Start
  summary: string; // one line on tiles
  lead: string;
  items: string[];
};

export const areas: Area[] = [
  {
    slug: "prawo-karne",
    title: "Prawo karne",
    short: "Prawo karne",
    summary: "Obrona podejrzanych i oskarżonych, reprezentacja pokrzywdzonych, apelacje i kasacje.",
    lead: "Bronię osób podejrzanych i oskarżonych oraz reprezentuję pokrzywdzonych na każdym etapie postępowania, od postępowania przygotowawczego do wykonania kary. Szczególnie zajmuję się sprawami karnymi.",
    items: [
      "Obrona podejrzanych i oskarżonych",
      "Reprezentacja pokrzywdzonych",
      "Oskarżyciel posiłkowy",
      "Prywatne akty oskarżenia",
      "Odroczenie i zawieszenie wykonania kary",
      "Wcześniejsze zatarcie skazania",
      "Rozłożenie grzywny na raty",
      "Dozór elektroniczny",
      "Apelacje, zażalenia i kasacje",
    ],
  },
  {
    slug: "prawo-rodzinne",
    title: "Prawo rodzinne i opiekuńcze",
    short: "Prawo rodzinne",
    summary: "Rozwody, separacja, alimenty, władza rodzicielska i kontakty z dzieckiem.",
    lead: "Sprawy rodzinne wymagają znajomości prawa, spokoju i dyskrecji. Szczególnie zajmuję się sprawami rozwodowymi, od pierwszej rozmowy do prawomocnego wyroku.",
    items: [
      "Rozwód",
      "Separacja",
      "Unieważnienie małżeństwa",
      "Podział majątku wspólnego",
      "Rozdzielność majątkowa",
      "Alimenty",
      "Ustalenie ojcostwa",
      "Władza rodzicielska",
      "Kontakty z dzieckiem",
      "Przysposobienie",
      "Opieka i kuratela",
    ],
  },
  {
    slug: "prawo-cywilne",
    title: "Prawo cywilne",
    short: "Prawo cywilne",
    summary: "Roszczenia o zapłatę, odszkodowania, spadki, służebności, sprawy konsumenckie.",
    lead: "Reprezentuję klientów w sporach o zapłatę, odszkodowanie i własność oraz w sprawach spadkowych, przed sądem i w negocjacjach z drugą stroną.",
    items: [
      "Roszczenia o zapłatę",
      "Wady przedmiotu umowy",
      "Niewykonanie lub nienależyte wykonanie umowy",
      "Ochrona dóbr osobistych",
      "Współwłasność",
      "Zasiedzenie",
      "Służebności",
      "Odszkodowania i zadośćuczynienia, także po wypadkach drogowych",
      "Klauzule niedozwolone",
      "Sprawy konsumenckie",
      "Księgi wieczyste",
      "Sprawy spadkowe",
      "Zabezpieczenie roszczeń",
    ],
  },
  {
    slug: "prawo-administracyjne-i-podatkowe",
    title: "Prawo administracyjne i podatkowe",
    short: "Prawo administracyjne i podatkowe",
    summary: "Reprezentacja przed organami oraz sądami administracyjnymi.",
    lead: "Reprezentuję klientów przed organami administracji i organami podatkowymi oraz przed wojewódzkimi sądami administracyjnymi i Naczelnym Sądem Administracyjnym.",
    items: [
      "Postępowanie przed organami administracji",
      "Postępowanie przed organami podatkowymi",
      "Odwołania od decyzji",
      "Skargi do wojewódzkiego sądu administracyjnego",
      "Skargi kasacyjne do Naczelnego Sądu Administracyjnego",
    ],
  },
  {
    slug: "srodki-odwolawcze",
    title: "Środki odwoławcze",
    short: "Środki odwoławcze",
    summary: "Apelacje, zażalenia i sprzeciwy.",
    lead: "Sporządzam środki odwoławcze również w sprawach, które wcześniej prowadził inny pełnomocnik lub strona samodzielnie. Termin na wniesienie apelacji wynosi zwykle 14 dni od doręczenia wyroku z uzasadnieniem.",
    items: ["Apelacje", "Zażalenia", "Sprzeciwy od nakazów zapłaty", "Sprzeciwy od wyroków zaocznych", "Kasacje i skargi kasacyjne"],
  },
];

export const getArea = (slug: string) => areas.find((a) => a.slug === slug);
