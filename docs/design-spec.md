# Kancelaria Adwokacka Adwokat Kamil Skórski: UI/UX design spec

Status: draft for review (14.12.2026)
Scope: the public website, the client booking flow and the admin panel.
Stack: Next.js (App Router) and Supabase, deployed on Vercel.

---

## 0. Summary

- **What the site is.** The website of a one-person **adwokat** practice in Łowicz. It also serves clients in Łódź and the surrounding area, and takes cases across Poland. Adwokat Kamil Skórski is a member of the Izba Adwokacka w Łodzi and has been on the list of adwokaci since 16.05.2016.
- **The look.** It takes its restraint from wlrk.com: a lot of white space, serif headlines, almost no imagery and a strict grid. We adapt that to the Polish Adwokatura: dark ink on warm paper, with **adwokacka green** (the colour of the żabot on an adwokat's toga) as the only accent.
- **Language.** Polish first. Every string is written in Polish. An English version is out of scope for v1, but i18n-ready routing is cheap to add later.
- **Ethics.** The copy follows the advertising rules in the *Zbiór Zasad Etyki Adwokackiej i Godności Zawodu* (§23 and following, as amended by the NRA on 26.05.2023). Section 10 lists them.
- **The notary error must not come back.** The current site describes the practice as a notary office: the image alt text "kancelaria notarialna Łowicz" and the closing banner "Kancelaria notarialna zaprasza do współpracy!". He is an **adwokat**, not a notariusz. The words *notariusz* and *notarialna* must not appear anywhere in the new site, including the copy, alt text, meta tags and structured data. Section 12 has a CI check for this.

---

## 1. Content inventory (taken from kancelaria.lowicz.pl)

| Field | Value |
|---|---|
| Name | Kancelaria Adwokacka Adwokat Kamil Skórski |
| Title | adwokat (Izba Adwokacka w Łodzi, on the list since 16.05.2016) |
| Address | ul. Zduńska 31 A, 99-400 Łowicz |
| Phone | 601 697 802 |
| E-mail | kamilzbigniewskorski@gmail.com (**recommendation:** move to a domain address such as kontakt@kancelaria.lowicz.pl) |
| Office hours | Mon–Fri 9:30–18:00, other times by individual arrangement |
| NIP / REGON | 8341782982 / 364949452 |
| Legal form | indywidualna działalność gospodarcza (sole proprietorship) |
| Area served | Łowicz, Łódź and the surrounding area, all of Poland |
| Specialisations | sprawy rozwodowe (divorce) and sprawy karne (criminal cases) |
| Map pin | about 52.104 N, 19.947 E |

**Practice areas (Zakres spraw)**

1. **Prawo karne** (criminal law): defending suspects and the accused; representing victims and subsidiary prosecutors; drafting private indictments; applications to defer or suspend a sentence; early expungement of a conviction; paying a fine in instalments; serving a sentence under electronic monitoring; appeals, complaints and cassations.
2. **Prawo rodzinne i opiekuńcze** (family and guardianship law): divorce; separation; annulment of a marriage; division of marital property; separate property regimes; alimony; establishing paternity; parental authority; contact with children; adoption; guardianship and curatorship.
3. **Prawo cywilne** (civil law): payment claims; defects in contracts; protection of personal rights; co-ownership; acquisitive prescription; easements; non-performance of contracts; damages and compensation, including road accidents; unfair contract terms; consumer cases; land and mortgage registers; inheritance; securing claims.
4. **Prawo administracyjne i podatkowe** (administrative and tax law): representation before administrative and tax authorities and before the administrative courts (WSA, NSA).
5. **Środki odwoławcze** (appeals): drafting appeals, complaints and objections. On the current site this is a separate item, so we present it as one too.

**Honorarium (fees).** The fee is agreed individually, either per hour or as a lump sum. It depends on the type and complexity of the case, the hours of work and the expected number of hearings. For representation in court, the fee takes into account the Rozporządzenie Ministra Sprawiedliwości z 22.10.2015 r. w sprawie opłat za czynności adwokackie (the regulation on fees for adwokat services). Court fees, treasury fees and travel outside the seat of the practice are not included in the fee.

**Keep:** the Latin maxim *Ignorantia legis neminem excusat*. It works well as a typographic epigraph.

**Ask DNW to supply:**
- optionally, a photo of the office building (there is no portrait, so the design does not depend on one)
- a short bio (education, aplikacja, languages)
- the sum insured under his OC (professional liability) policy, if he wants to show it
- a domain e-mail address

---

## 2. Design principles

1. **Typography carries the design.** There is no stock photography: no gavels, no scales of justice, no handshakes. The hierarchy comes from type size, weight and the space around it.
2. **Restraint signals trust.** There is one accent colour, there are no gradients or shadows beyond 1 px rules, and motion is kept to a minimum.
3. **Every page has one clear action.** The booking call to action, *Umów konsultację*, is always one click away. It is never pushy, as the ethics rules forbid "insistent" content.
4. **Information comes before promotion.** The copy says what he does and how to reach him. It never says how good he is.
5. **Fast and accessible.** The site meets WCAG 2.2 AA and Lighthouse scores ≥ 95. There is no JavaScript on the public pages except where the booking flow needs it.

---

## 3. Sitemap

```
/                               Start
/o-kancelarii                   O kancelarii (about the adwokat, membership in the Izba, values)
/zakres-spraw                   Zakres spraw (overview of the 5 areas)
  /zakres-spraw/prawo-karne
  /zakres-spraw/prawo-rodzinne
  /zakres-spraw/prawo-cywilne
  /zakres-spraw/prawo-administracyjne-i-podatkowe
  /zakres-spraw/srodki-odwolawcze
/honorarium                     Honorarium
/aktualnosci                    Aktualności i notatki (list, filterable by type)
  /aktualnosci/[slug]           Single post
/umow-konsultacje               Booking (steps 1–4)
  /umow-konsultacje/wyslano     Confirmation that the request was sent
/wizyta/[token]                 Client manages their booking (view or cancel)
/kontakt                        Kontakt (details, map, hours)
/informacje-prawne              Informacje prawne (the legally required provider details)
/polityka-prywatnosci           Polityka prywatności (RODO + cookies)

/admin                          → redirects to /admin/pulpit (requires login)
/admin/logowanie
/admin/pulpit                   Dashboard
/admin/rezerwacje               Bookings
/admin/dostepnosc               Availability
/admin/wpisy                    News and notes (CMS)
/admin/ustawienia               Office details, hours, account, MFA
```

**Main navigation (desktop):** Zakres spraw · O kancelarii · Honorarium · Aktualności · Kontakt, plus a button **Umów konsultację**.

**Notes (confirmed by DNW, 14.12.2026).** **Notatki** are public legal notes that the adwokat writes in the admin panel, for example "Jak przygotować się do sprawy rozwodowej" ("How to prepare for a divorce case"). He adds each one to the matching section of the news page, and everyone can read them. They are a second type of public post, next to aktualności, which are firm announcements such as holiday closures. Both types share one editor and one list page, with a filter.

---

## 4. Visual language

### 4.1 Colour

| Token | Hex | Use | Contrast on paper |
|---|---|---|---|
| `--paper` | `#FAF8F4` | Page background (warm, like uncoated paper) | n/a |
| `--paper-2` | `#F0ECE4` | Alternate section background, cards | n/a |
| `--ink` | `#1A1D1B` | Text, headlines, dark footer | 16.0:1 |
| `--stone` | `#5C5A54` | Secondary text, metadata | 6.5:1 |
| `--rule` | `#D8D2C6` | Decorative hairlines only | n/a (not used for meaning) |
| `--border` | `#8A857B` | Borders of form fields and other interactive outlines | 3.5:1 (meets the 3:1 rule for non-text elements) |
| `--green` | `#1F4A38` | **Accent:** links, primary button, focus ring, active nav item | 9.5:1 |
| `--green-dark` | `#163628` | Hover and pressed states | 12.4:1 |
| `--brass` | `#8A6D3B` | Optional fine detail only: numerals, the epigraph. Never body text | 4.6:1 |
| `--error` | `#A12A2A` | Validation errors | 6.9:1 |
| `--success` | `#2F6B3F` | Confirmations | 6.0:1 |

Why green: the green żabot of an adwokat's toga marks the profession in Poland. Radcowie prawni wear blue, prokuratorzy red and sędziowie violet. Using green is a quiet, accurate reference to the Adwokatura, and it does not borrow the NRA's logo or the Bar's emblem. The emblem may only be used under the Bar's own rules, so we do not use it.

Dark sections, such as the footer and the contact strip: background `--ink`, text `--paper` (16:1), secondary text `#B9B4AA` (8.2:1).

### 4.2 Typography

Both families are on Google Fonts with the latin-ext subset, so they include all Polish diacritics: ą ć ę ł ń ó ś ź ż. Load them through `next/font` so they are self-hosted. The site makes no requests to Google's servers, which matters for RODO.

- **Display / headings:** *EB Garamond* (weights 400, 500 and 400 italic). A classical book face, in the register of the WLRK serif.
- **Text / UI:** *Inter* (weights 400, 500 and 600, with tabular figures for times and dates).

| Style | Font | Size desktop / mobile | Line height | Notes |
|---|---|---|---|---|
| Display | EB Garamond 400 | 64 / 40 px | 1.05 | Hero only, letter-spacing −0.01em |
| H1 | EB Garamond 400 | 48 / 34 | 1.1 | |
| H2 | EB Garamond 400 | 34 / 28 | 1.15 | |
| H3 | EB Garamond 500 | 24 / 22 | 1.25 | |
| Eyebrow | Inter 500 | 13 / 12 | 1.4 | Small caps feel: uppercase, letter-spacing 0.12em, colour `--stone` (WLRK's "FIND AN ATTORNEY" style) |
| Body L | Inter 400 | 19 / 17 | 1.6 | Lead paragraphs |
| Body | Inter 400 | 17 / 16 | 1.65 | Maximum line length 68ch |
| Small | Inter 400 | 14 | 1.5 | Metadata, footer |
| Button | Inter 500 | 15 | 1 | Uppercase, letter-spacing 0.06em |

Polish typesetting rules:
- Use a non-breaking space after one-letter words (a, i, o, u, w, z) so they never end a line. A small helper `sierotki()` applies it to rich text.
- Dates are written `14 grudnia 2026` or `14.12.2026`. Times use the 24 h clock, `9:30`.
- Quotation marks are „…”.
- Phone numbers are written `601 697 802`, with a `tel:+48601697802` link.

### 4.3 Grid and space

- 12-column grid. Maximum content width 1200 px. Gutters 24 px; page margins 24 px on mobile, 48 px on desktop.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Sections are separated by 96–128 px on desktop and 64 px on mobile.
- Body text sits in columns 3–10 of the grid. Headlines may start in column 1.
- Hairline rules (`1px --rule`) separate list items, as in WLRK's news lists.

### 4.4 Imagery

- **No portrait** (DNW confirmed none is available). The design is fully typographic and must look finished without one. Where a portrait would usually go, use a large EB Garamond pull quote or the facts block (Izba, year of entry, specialisations).
- Optionally, one exterior photo of the office at ul. Zduńska.
- No icons, except functional ones (Lucide, 1.5 px stroke): phone, mail, map pin, calendar, arrow, menu, close.
- The logo is a typographic wordmark, not a pictogram:
  ```
  KANCELARIA ADWOKACKA          ← Inter 500, 11 px, tracking 0.18em, stone
  Adwokat Kamil Skórski         ← EB Garamond 400, 22 px, ink
  ```
  Favicon: a monogram "KS" in EB Garamond, paper colour on green.

### 4.5 Motion

- Hover: link underline grows from 1 px to 2 px over 150 ms; buttons darken to `--green-dark`.
- Page transitions: none.
- Respect `prefers-reduced-motion` everywhere.

### 4.6 Revised direction: closer to WLRK, more green (14.12.2026, supersedes 4.1–4.4 where they differ)

DNW asked for the layout to follow wlrk.com more closely, with more green. The mockups on the design canvas use this direction.

- **Hero.** Full-screen deep green field (`#173528`) with faint 1 px vertical lines every 240 px, an architectural texture in place of WLRK's building photo. The firm name sits centred in spaced small capitals: "Kancelaria Adwokacka", with "Adwokat Kamil Skórski · Łowicz" under it. A chevron points down. The header over the hero holds only the phone number, an outlined "Umów konsultację" button and a menu button. The menu opens a full-screen green overlay with large serif links.
- **Section label bars.** Each home-page section opens with a pale green bar (`#DCE6DF`) holding the section name in small uppercase, and a solid green block on the right with "Zobacz więcej ›", as WLRK does with "In the News / View More".
- **Tiled panels.** Content sits in full-width rows of three tiles, alternating three pale green tints (`#EEF3EF`, `#F6F9F7`, `#E6EEE8`), with a large serif title, a short text and an uppercase green link. One tile per row can be solid green (`#1F5C42`) for the booking call to action.
- **Typography.** Wordmark: *Cormorant SC* 500. Headings: *Playfair Display* 400 (the WLRK heading style). Text: *Source Sans 3* 400/600. All three include Polish characters.
- **Palette.** Deep green `#173528` (hero), dark green `#123826` (footer, admin sidebar, hover), green `#1F5C42` (buttons, links, blocks), pale greens `#DCE6DF`, `#E6EEE8`, `#EEF3EF`, `#F6F9F7`, text `#1C2420`, secondary text `#3F4A44` and `#5A665F`, white background. The brass accent is dropped. Every text pair checked at 5:1 or better.
- **Footer.** Dark green, the small-caps wordmark, then the address, phone, hours, NIP and REGON on two lines, and the legal links.

### 4.7 No AI clichés (anti "AI slop")

The site must look written and designed by a person for this practice. These are banned in design and copy:

- Uppercase tracked "eyebrow" labels above every heading. Uppercase is used only in the label bars, buttons and small links, as on WLRK.
- Numbered section markers ("01", "02") and decorative numerals.
- Big-number stat blocks ("od 2016" in giant type, "500+ spraw", "98% skuteczności").
- Gradient washes, glows, glassmorphism, drop shadows, rounded cards with coloured left borders, emoji and decorative icons.
- Generic stock or AI-generated imagery (gavels, scales, handshakes, marble columns).
- Filler copy: "Twój zaufany partner", "kompleksowa obsługa", "z pasją i zaangażowaniem", "w dzisiejszym dynamicznym świecie", triplets of adjectives, rhetorical questions as headings.
- Em dashes as sentence glue, arrow characters in links ("→"), and friendly greetings in the admin panel ("Dzień dobry!").
- Invented testimonials, ratings, logos or results.

Copy is short, factual and in plain Polish: what he does, where, when, and how to book. Every sentence should be one the adwokat would sign.

---

## 5. Components

| Component | Spec |
|---|---|
| **Header** | 80 px tall on desktop, 64 px on mobile. Wordmark on the left, nav on the right, the CTA button last. Sticky, with a background in `--paper`, plus a 1 px `--rule` border once the page is scrolled. The active page is marked with a 2 px green underline and `aria-current="page"`. |
| **Mobile menu** | Hamburger button, 44 × 44 px, with the label "Menu". Opens a full-screen sheet in `--paper`: nav items in EB Garamond at 28 px, the CTA, then phone and address at the bottom. Focus is trapped while open, Esc closes it, and focus returns to the button. |
| **Button: primary** | Green background, paper text, 48 px tall, 24 px horizontal padding, radius 2 px (nearly square). |
| **Button: secondary** | Transparent, with a 1 px ink border and ink text. |
| **Text link** | Green, with an underline offset 3 px. Arrow links ("Czytaj dalej →") as in WLRK. |
| **Eyebrow + heading** | The section opener: an uppercase eyebrow, then an H2 below it. |
| **Numbered list item** | Used for the practice areas: a brass numeral "01" in EB Garamond, the title in H3, a one-line description and an arrow. A rule sits between items, and the whole row is clickable. |
| **Post item** | Date and type as small text in `--stone` ("12 grudnia 2026 · Notatka"), the title in H3, a two-line excerpt, and a "Czytaj dalej" link. |
| **Contact block** | Address, phone, e-mail and hours in a `<dl>`. Each value is a link where possible. |
| **Map** | A static map image (OpenStreetMap tile, generated at build time) with a "Pokaż na mapie Google" link. Google Maps is not embedded by default, because it sets cookies (see 11.2). |
| **Notice / callout** | A 2 px green left border on a `--paper-2` background. Used for "Informacja nie stanowi porady prawnej" ("This information is not legal advice") and for booking hints. |
| **Form field** | Label above the field, 16 px, never a placeholder used as the label. The field is 48 px tall with a 1 px `--border` border. On focus, the border turns green and a 3 px green focus ring appears. Errors show red text below the field, linked with `aria-describedby`. |
| **Footer** | Background `--ink`. Four columns: the wordmark and the line "Adwokat, członek Izby Adwokackiej w Łodzi"; contact details; office hours; links to Informacje prawne, Polityka prywatności, Ustawienia cookies (only if analytics are ever added) and Logowanie dla kancelarii (small and discreet). At the bottom: "© 2026 Kancelaria Adwokacka Adwokat Kamil Skórski · NIP 8341782982". |

---

## 6. Page layouts

Desktop is described below. Section 9 covers mobile.

### 6.1 Start (`/`)

```
┌───────────────────────────────────────────────────────────────┐
│ KANCELARIA ADWOKACKA                                           │
│ Adwokat Kamil Skórski     Zakres spraw  O kancelarii  …  [UMÓW]│
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ŁOWICZ · ŁÓDŹ · CAŁA POLSKA                    (eyebrow)     │
│                                                               │
│  Pomoc prawna w sprawach                                      │
│  karnych, rodzinnych i cywilnych.               (Display)     │
│                                                               │
│  Adwokat Kamil Skórski prowadzi kancelarię adwokacką          │
│  w Łowiczu. Reprezentuje klientów przed sądami i urzędami     │
│  w całym kraju.                                  (Body L)     │
│                                                               │
│  [ UMÓW KONSULTACJĘ ]   601 697 802                           │
│                                                               │
│  ─────────────────────────────────────────────────────────    │
│  Ignorantia legis neminem excusat.   (EB Garamond italic,     │
│  — Nieznajomość prawa nie usprawiedliwia.   brass, small)     │
├───────────────────────────────────────────────────────────────┤
│  ZAKRES SPRAW                                                 │
│  W czym mogę pomóc                                            │
│  01  Prawo karne                    Obrona, oskarżyciel…   →  │
│  ──────────────────────────────────────────────────────────── │
│  02  Prawo rodzinne i opiekuńcze    Rozwody, alimenty…     →  │
│  03  Prawo cywilne …                                         →│
│  04  Prawo administracyjne i podatkowe                       →│
│  05  Środki odwoławcze                                       →│
├───────────────────────────────────────────────────────────────┤
│  O KANCELARII     (cols 1–4: "od 2016" in large EB Garamond)  │
│                   Adwokat Kamil Skórski                       │
│                   Wpisany na listę adwokatów Izby Adwokackiej │
│                   w Łodzi w 2016 r. Szczególnie zajmuje się   │
│                   sprawami rozwodowymi i karnymi.             │
│                   Więcej o kancelarii →                       │
├───────────────────────────────────────────────────────────────┤
│  AKTUALNOŚCI I NOTATKI                          Wszystkie →   │
│  [post] │ [post] │ [post]      (3 columns, latest 3)          │
├───────────────────────────────────────────────────────────────┤
│  (ink background)                                             │
│  Umów konsultację w kancelarii lub telefonicznie.             │
│  [ WYBIERZ TERMIN ]                                           │
│  ul. Zduńska 31 A, 99-400 Łowicz · pn–pt 9:30–18:00           │
├───────────────────────────────────────────────────────────────┤
│ footer                                                        │
└───────────────────────────────────────────────────────────────┘
```

Copy note: "Szczególnie zajmuje się…" ("focuses in particular on…") is factual and allowed. Do **not** use "specjalista", "najlepszy" or "skuteczny" ("specialist", "the best", "effective"). See section 10.

### 6.2 Zakres spraw (`/zakres-spraw`) and the area pages

- Overview page: an H1, a one-paragraph introduction, then the numbered list from the home page. Each item has three or four bullet examples.
- Area page (`/zakres-spraw/prawo-karne` and the others) has two columns:
  - **Main column (cols 1–8):** H1; a lead paragraph; "W jakich sprawach pomagam" ("Cases I help with"), the full bullet list from section 1; "Jak wygląda współpraca" ("How working together goes"), three steps: konsultacja → pełnomocnictwo i ustalenie honorarium → prowadzenie sprawy (consultation → power of attorney and agreeing the fee → handling the case); a notice saying the text is not legal advice.
  - **Sidebar (cols 10–12, sticky):** a card with "Umów konsultację", the phone number and links to the other areas.

### 6.3 O kancelarii (`/o-kancelarii`)

- No portrait. Left column: a large EB Garamond pull quote or "Adwokat od 2016 r.". Right column: the bio.
- Facts in a `<dl>`: Izba Adwokacka w Łodzi; on the list of adwokaci since 16.05.2016; languages; insured with OC (if DNW wants to show it).
- A section "Zasady współpracy" ("How we work"), with three short paragraphs: tajemnica adwokacka (professional secrecy), checking for conflicts of interest, and transparent fees.

### 6.4 Honorarium (`/honorarium`)

- The content from section 1, set as three numbered paragraphs.
- **Every consultation is paid** (confirmed by DNW). No fixed price is shown: the cost of a consultation depends on the case and is agreed individually, as on the current site. The page says "Konsultacje są płatne. Koszt ustalany jest indywidualnie, w zależności od sprawy." ("Consultations are paid. The cost is agreed individually, depending on the case.")
- A callout: "Opłaty sądowe i skarbowe nie są wliczone w honorarium" ("Court and treasury fees are not included in the fee").

### 6.5 Aktualności (`/aktualnosci`) and a single post

- List page: an H1 and filter tabs (Wszystkie · Aktualności · Notatki), implemented as links with a `?typ=` parameter so they work without JavaScript. Items are separated by rules, 10 per page, with pagination ("Starsze wpisy →").
- Single post:
  - A 68ch reading column, with the date and type above the H1.
  - The body is rich text: H2, H3, lists, quotes and links. No embedded media other than images.
  - Footer: "Stan prawny na dzień: …" ("The law as at: …"), shown for notatki. This matters for legal notes.
  - "Wpis ma charakter informacyjny i nie stanowi porady prawnej" ("This post is for information only and is not legal advice").
  - The booking CTA.

### 6.6 Kontakt (`/kontakt`)

- Left: the contact block (address, phone, e-mail, office hours), NIP and REGON in small text, and a "Wskazówki dojazdu" ("Directions") paragraph covering parking and the entrance, for DNW to fill in.
- Right: the static map image and the "Otwórz w Mapach Google" link.
- Below: a "Umów konsultację" block. There is **no** generic contact form. The booking flow replaces it, which keeps sensitive case details out of an unstructured form (see 11).

### 6.7 Informacje prawne (`/informacje-prawne`)

Required provider information under the *ustawa o świadczeniu usług drogą elektroniczną* (the act on electronic services) and the services directive:
- full name, address, e-mail and phone;
- NIP and REGON;
- professional title "adwokat", awarded in Poland;
- the professional body: Okręgowa Rada Adwokacka w Łodzi / Naczelna Rada Adwokacka;
- the professional rules that apply, with links to *Prawo o adwokaturze* and the *Zbiór Zasad Etyki Adwokackiej i Godności Zawodu*;
- the OC insurer.

---

## 7. Booking flow (`/umow-konsultacje`)

**Model: the client sends a request, and the adwokat confirms it.** The adwokat must check for conflicts of interest before meeting a client (a duty under the Kodeks etyki adwokackiej), so a booking is not final until he confirms it. The UI says this clearly. The slot is held in the meantime, so no one else can book it.

### 7.1 Steps

A single page with four steps. The progress indicator reads "Krok 2 z 4" ("Step 2 of 4"). Each step is its own URL state, so the browser's back button works.

1. **Rodzaj konsultacji** (type of consultation): radio cards.
   - W kancelarii, Łowicz (in the office) · 60 min
   - Telefonicznie (by phone) · 30 min

   There are no video consultations (confirmed by DNW). A line under the cards reads "Konsultacje są płatne, koszt ustalany indywidualnie" ("Consultations are paid; the cost is agreed individually"). No prices are shown.

   Optionally, the area of law, picked from the 5 areas plus "Inna / nie wiem" ("Other / I don't know"). It helps with preparation and the conflict check.
2. **Termin** (date and time):
   - Desktop: a month calendar on the left and the free slots for the selected day on the right.
   - Mobile: a horizontal strip of days, then a list of slots.
   - Days with no free slots are disabled, with `aria-disabled` and a tooltip "Brak wolnych terminów" ("No free slots").
   - Times are always in Europe/Warsaw.
   - Clients can book up to 8 weeks ahead, and no sooner than 24 h from now. Both limits are set in the admin panel.
3. **Dane** (details):
   - First and last name (required), phone (required), e-mail (required, for the confirmation).
   - Optionally, an opposing party's name, used only for the conflict check. Label: "Nazwisko / nazwa strony przeciwnej (jeśli dotyczy)" ("Name of the opposing party, if any").
   - Optionally, a short note, at most 500 characters, with the hint: "Prosimy nie podawać tu szczegółów sprawy ani danych szczególnych kategorii (np. o zdrowiu). Omówimy je na konsultacji." ("Please do not give case details or special-category data here, such as health information. We will discuss them at the consultation.")
   - A required checkbox: "Zapoznałem/-am się z Polityką prywatności" ("I have read the Privacy Policy"), with a link.
   - Not a marketing consent. There is no newsletter.
4. **Podsumowanie** (summary): the type, date and time, address or channel, and the details, each with an "Edytuj" ("Edit") link, then the button **Wyślij prośbę o termin** ("Send the request").

### 7.2 After the client submits

- `/umow-konsultacje/wyslano` says: "Dziękujemy. Prośba o konsultację 18 grudnia 2026, 10:00 została wysłana. Potwierdzimy termin e-mailem, zwykle w ciągu jednego dnia roboczego." ("Thank you. The request for a consultation on 18 December 2026 at 10:00 has been sent. We will confirm the time by e-mail, usually within one working day.") It offers an "Dodaj do kalendarza (.ics)" ("Add to calendar") link, which works only once the booking is confirmed.
- The client receives an e-mail saying the request was received, with a link to `/wizyta/[token]` where they can view or cancel it.
- The adwokat receives an e-mail notification and sees the request in the admin panel.
- When the adwokat **confirms**, the client receives an e-mail with an .ics attachment and the address (or, for a phone consultation, the note that the adwokat will call).
- When he **declines**, the client receives a polite e-mail. It gives no reason, which protects professional secrecy and covers conflicts of interest. The slot is released.
- Requests that have not been confirmed expire after 48 h. The slot is released and the client is told by e-mail.
- **Cancelling.** The client can cancel up to 24 h before the consultation through the token link. Later than that, the page shows the phone number instead.
- A reminder e-mail goes out 24 h before the consultation.

### 7.3 States and edge cases

- If the slot is taken while the client fills in the form, they see a clear message at step 4: "Ten termin został właśnie zajęty. Wybierz inny." ("This time has just been taken. Please choose another.") They are sent back to step 2 with the same day selected.
- If no slots are free in the next 8 weeks, the page shows a message with the phone number.
- Spam protection: a honeypot field, rate limiting per IP address, and Cloudflare Turnstile or Vercel BotID only if spam appears. No reCAPTCHA, because it sends data to Google.
- Payments: every consultation is paid, but there is no online payment in v1. The client pays at the office, or by bank transfer for a phone consultation, with the details given in the confirmation e-mail.

---

## 8. Admin panel (`/admin`)

The admin panel is for one user, the adwokat himself. It runs on desktop and on a phone. It uses the same typefaces as the public site, but it is denser: Inter throughout, 15 px base size, no EB Garamond except in the page titles.

### 8.1 Login (`/admin/logowanie`)

- Supabase Auth with e-mail and password, plus **TOTP two-factor authentication, required**. Supabase supports MFA. Client data falls under professional secrecy, so 2FA is not optional.
- No public sign-up. The account is created once by hand.
- After a failed login the error is generic: "Nieprawidłowe dane logowania" ("Incorrect login details"). Supabase rate-limits attempts.
- Sessions end 7 days after login. Five failed logins lock the account for 30 minutes.

### 8.2 Layout

- Desktop: a left sidebar, 240 px wide, with Pulpit · Rezerwacje (with a badge for pending requests) · Dostępność · Wpisy · Ustawienia, plus "Zobacz stronę ↗" ("View site") and "Wyloguj" ("Log out") at the bottom.
- Mobile: a bottom tab bar with the four main sections.

### 8.3 Pulpit (dashboard)

- "Do potwierdzenia" ("To confirm"): pending requests, each with **Potwierdź** (confirm) and **Odrzuć** (decline) buttons inline. This is the most important block.
- "Dzisiaj i jutro" ("Today and tomorrow"): confirmed consultations.
- Shortcuts: "Zablokuj dzień" ("Block a day"), "Nowy wpis" ("New post").

### 8.4 Rezerwacje (bookings)

- A list view with filter tabs: Oczekujące (pending) · Potwierdzone (confirmed) · Przeszłe (past) · Odrzucone / anulowane (declined or cancelled).
- Each row shows the date and time, the type, the client's name and phone, the area of law and the status.
- A booking's detail view is a drawer that opens on the right. It shows all fields, including the opposing party, plus the actions: Potwierdź (confirm), Odrzuć (decline, with a confirmation dialog), Zmień termin (reschedule, which proposes a new slot and e-mails the client) and Oznacz jako odbyta / nieobecność (mark as held or as a no-show).
- A private "Notatka wewnętrzna" (internal note) field on each booking. It is visible only in the admin panel.
- Status changes are written to an audit log.

### 8.5 Dostępność (availability): "manually set availability"

This is the core of what DNW asked for. It has two layers:

1. **Tygodniowy grafik (weekly schedule):** the default week. Each row is a weekday, with a toggle (on or off) and one or more time ranges, e.g. "Pn 9:30–13:00, 14:00–18:00". The defaults come from the office hours, Mon–Fri 9:30–18:00. A setting for each consultation type controls the slot length and the buffer between consultations (default 15 min).
2. **Wyjątki (exceptions):** a month calendar. Clicking a day opens a panel that offers to:
   - block the whole day ("Zablokuj cały dzień", e.g. for a hearing in Łódź or a holiday), with an optional private reason;
   - block particular hours;
   - add extra hours on a day that is normally off ("Dodaj godziny", e.g. Saturday 10:00–13:00).

   Dragging across several days selects a range, e.g. for a holiday. Blocked days show hatched; extra hours show a green dot; days with bookings show a count.

   Blocking a day that already has confirmed bookings shows a warning: "Na ten dzień są 2 potwierdzone wizyty. Czy powiadomić klientów i zaproponować nowy termin?" ("There are 2 confirmed appointments on this day. Notify the clients and propose a new time?")

- A preview panel, "Tak widzą to klienci" ("What clients see"), shows the free slots for the next 7 days.
- Booking window settings: how far ahead clients can book (default 8 weeks) and the minimum notice (default 24 h).
- Public holidays in Poland are blocked automatically, and the adwokat can override this.

### 8.6 Wpisy (news and notes)

- A list with the title, the type (Aktualność or Notatka), the status (Szkic, Opublikowany, Zaplanowany: draft, published, scheduled) and the date.
- **Editor:**
  - Fields: title, slug (generated automatically, editable), type, an excerpt (max 200 characters, used in lists and the meta description), the body, an optional cover image, and "Stan prawny na dzień" (the law as at a date; notatki only).
  - The body is rich text in a minimal Tiptap editor with: H2, H3, bold, italic, link, bulleted and numbered lists, quote and image. No colour or font controls, so posts stay consistent with the site.
  - Actions: Podgląd (preview), Zapisz szkic (save draft), Opublikuj (publish), Zaplanuj (schedule), Usuń (delete, with a confirmation dialog; a soft delete).
  - Before publishing, a soft check of the ethics rules: if the text contains words such as "najlepszy", "gwarantuję", "100%", "wygramy" or "notariusz", the editor shows a hint. It does not block publishing.

### 8.7 Ustawienia (settings)

- Office details: address, phone, e-mail and hours. These feed the footer, the Kontakt page and the structured data, so they are edited in one place.
- Consultation types: name, length and whether it is active.
- E-mail templates: a preview of each, with the wording editable.
- Account: change password, manage 2FA.
- RODO: export or delete the data of a given client (see 11.3).

---

## 9. Mobile

- Designed mobile-first. Breakpoints: `sm` 640, `md` 768, `lg` 1024, `xl` 1280.
- Below `lg`, the nav collapses into the hamburger menu.
- A sticky bottom bar on public pages for mobile (not shown on `/umow-konsultacje`), 56 px tall: **Zadzwoń** (call) and **Umów konsultację**, each half the width. Phone calls are the main contact route for local clients.
- The practice-area list stays one column, with the numeral above the title.
- Booking step 2: a horizontal strip of days that scrolls and snaps, with 44 px tap targets, then the slots as a 3-column grid of buttons.
- Admin: the tables become cards; the drawer becomes a full-screen sheet.
- Every tap target is ≥ 44 × 44 px.

---

## 10. Ethics rules for copy and design (Adwokatura)

Source: *Zbiór Zasad Etyki Adwokackiej i Godności Zawodu*, §23 and following, as amended by the Naczelna Rada Adwokacka on 26.05.2023 (which allowed adwokaci to advertise, within limits).

| Allowed | Not allowed |
|---|---|
| Factual information about the practice, practice areas, contact, fees and how they are calculated | Comparisons with other adwokaci ("lepszy niż…", better than…) |
| Prices, if the page says what they include (VAT, expenses) | Promising or suggesting outcomes: "wygramy", "gwarancja sukcesu", "100% skuteczności" ("we will win", "guaranteed success", "100% effective") |
| Client opinions and references to cases, **only** with the client's documented consent to the form, content and context | Exploiting fear or urgency: "Zadzwoń teraz zanim będzie za późno!" ("Call now before it's too late!") |
| Professional articles (notatki) | Insistent or intrusive forms: pop-ups, chat bubbles that start on their own, countdown timers |
| | Misleading titles. **He is an adwokat, not a notariusz, radca prawny or "kancelaria prawna" in a sense that hides his title.** |
| | Undignified imagery or tone |

Rules for the build:
- Every page shows the title "adwokat" next to his name, at least in the header wordmark.
- No testimonials section in v1. One can be added later, together with a written-consent record.
- No "Specjalista od rozwodów" ("divorce specialist"). Use "Szczególnie zajmuję się sprawami rozwodowymi i karnymi" ("I focus in particular on divorce and criminal cases"), which matches the current site.
- No "porada prawna online za darmo" (free online legal advice). The site does not give advice. Posts say so (see 6.5).
- The adwokat is responsible for any advertising published for him. That includes the Google Business profile, which should be checked for the "notariusz" category and corrected.

---

## 11. RODO, cookies and professional secrecy

### 11.1 Data minimisation and storage

- **Booking collects only:** name, phone, e-mail, the type and time of the consultation, optionally the opposing party (for the conflict check), and optionally a short note. The note is labelled to discourage case details.
- **Hosting in the EU:** the Supabase project in `eu-central-1` (Frankfurt), Vercel functions in `fra1`, and an EU sending region for transactional e-mail (e.g. Resend in the EU or an equivalent).
- Data processing agreements (DPA) are signed with Supabase, Vercel and the e-mail provider.
- **Retention:**
  - Requests that are declined or expire are deleted after 30 days.
  - Bookings that took place, if the person did not become a client, are deleted after 12 months.
  - Once someone becomes a client, their data moves to his case management, outside this system.
  - A scheduled Supabase cron job handles the deletions.
- Row Level Security on every table. Public pages read only published posts and *free slots*; they never read booking rows. All booking writes go through a server action that uses the service role.

### 11.2 Cookies

- By default the public site sets **no cookies** that need consent:
  - no Google Fonts requests (the fonts are self-hosted);
  - no embedded Google Maps (a static image is used instead);
  - no reCAPTCHA;
  - no Facebook pixel.
- Admin auth cookies are strictly necessary and apply only to `/admin`.
- Under art. 399 of the Prawo komunikacji elektronicznej (the electronic communications law, which replaced the Prawo telekomunikacyjne in November 2024), strictly necessary cookies need no consent. **So v1 needs no cookie banner.** The privacy policy simply lists the cookies.
- For analytics, use a cookieless tool (Vercel Web Analytics or Plausible, hosted in the EU). If DNW ever wants Google Analytics or a Maps embed, a consent banner becomes required. It must then have "Odrzuć" (reject) and "Akceptuj" (accept) buttons of equal weight, and nothing preselected.

### 11.3 Privacy policy and rights

- The *Polityka prywatności* page names:
  - the controller (Kamil Skórski, Kancelaria Adwokacka, address and contact);
  - the purposes and legal bases: art. 6(1)(b) of RODO for steps before entering a contract, and art. 6(1)(f) for the conflict check and for defending claims;
  - the recipients (the processors above);
  - the retention periods;
  - the data subject's rights, and the right to complain to the PUODO (the Polish data protection authority);
  - the cookies.
- The information required by art. 13 is shown in short form under the booking form, with a link to the full policy.
- Admin → Ustawienia → RODO lets the adwokat find a person by e-mail and export or delete their data.
- Professional secrecy (tajemnica adwokacka): booking e-mails contain only the date and time, the type and the address. They never contain the client's note or the opposing party.

### 11.4 Accessibility (dostępność)

- Target: **WCAG 2.2 AA**.
- Applying the Polish act on accessibility requirements (implementing the EAA) to this practice: it is a micro-enterprise, so it is probably exempt. We still build to AA.
- Checklist:
  - semantic landmarks (`header`, `nav`, `main`, `footer`) and a "Przejdź do treści" ("Skip to content") link;
  - one H1 per page, with headings in logical order;
  - `lang="pl"` on the `<html>` element; Latin phrases wrapped in `<span lang="la">`;
  - a visible focus state everywhere (a 3 px green ring with a 2 px offset);
  - contrast as in 4.1, with all text ≥ 4.5:1 and field borders ≥ 3:1;
  - forms: real `<label>` elements; errors announced through `aria-live="polite"`; the list of errors summarised at the top on submit; autocomplete attributes (`name`, `tel`, `email`);
  - the calendar can be used with the keyboard (arrow keys move between days, Enter selects), following the ARIA grid pattern. The free slots for a day are a list of buttons;
  - text can be resized to 200% without loss of content; the layout reflows at 320 px;
  - alt text on every image, and **never** "notariusz".
- An accessibility statement (deklaracja dostępności) in the footer is optional for a private business, but it is a good sign of care.

---

## 12. SEO and metadata

- Title pattern: `{Strona} · Adwokat Kamil Skórski, Łowicz`. The home page title: `Adwokat Łowicz – Kamil Skórski | Kancelaria Adwokacka`.
- Meta descriptions: from the post excerpt, or written by hand for static pages.
- JSON-LD: a `LegalService` (or `Attorney`) entity with the name, address, `telephone`, `openingHours` "Mo-Fr 09:30-18:00", `areaServed` Łowicz, Łódź, Polska, and `geo`. `Person` for him, with `jobTitle: "adwokat"`. `BlogPosting` for posts.
- `sitemap.xml` and `robots.txt`. `/admin` and `/wizyta/*` are `noindex`.
- 301 redirects from the old URLs: `/zakres-spraw/`, `/honorarium/` and `/kontakt/` map to the new routes.
- **CI guard:** a test fails the build if `notariusz` or `notarialn` appears in any source, content or generated HTML. It is case-insensitive and catches Polish inflections.

---

## 13. Design tokens (for the Tailwind theme)

```css
:root {
  --white: #FFFFFF;   --ink: #1C2420;
  --text-2: #3F4A44;  --text-3: #5A665F;
  --green-deep: #173528; --green-dark: #123826; --green: #1F5C42;
  --green-bar: #DCE6DF;  --tint-1: #EEF3EF; --tint-2: #F6F9F7; --tint-3: #E6EEE8;
  --border: #8A857B;  --rule: #C9D8CE;
  --error: #A12A2A;   --success: #2F6B3F;

  --font-wordmark: "Cormorant SC", Georgia, serif;
  --font-serif: "Playfair Display", Georgia, serif;
  --font-sans: "Source Sans 3", system-ui, sans-serif;

  --radius: 2px;
  --focus: 0 0 0 2px var(--paper), 0 0 0 5px var(--green);
  --maxw: 1200px;  --measure: 68ch;
}
```

---

## 14. Data model sketch (to guide the implementation)

| Table | Key fields |
|---|---|
| `consultation_types` | id, name, duration_min, buffer_min, mode (office or phone), active |
| `availability_rules` | id, weekday (0–6), start_time, end_time (the weekly schedule) |
| `availability_exceptions` | id, date, start_time?, end_time?, kind (`block` or `extra`), note |
| `bookings` | id, type_id, starts_at, ends_at, status (`pending`, `confirmed`, `declined`, `cancelled`, `expired`, `done` or `no_show`), name, phone, email, opposing_party?, note?, internal_note?, manage_token_hash, created_at |
| `posts` | id, type (`aktualnosc` or `notatka`), title, slug, excerpt, body_json, cover_url?, legal_state_date?, status, published_at |
| `settings` | a singleton row: office details, hours, booking window |
| `audit_log` | actor, action, entity, entity_id, at |

The free slots are computed on the server: the weekly rules, plus extra hours, minus blocks, minus pending and confirmed bookings, minus the buffer. A unique constraint on (`starts_at`) for active bookings prevents double booking.

---

## 15. Decisions and open questions

Decided by DNW on 14.12.2026:

- Notatki are public legal notes, filed under the matching section of the news page.
- There are no video consultations, only in the office or by phone.
- Every consultation is paid. The cost is agreed individually for each case, and no prices are shown.
- There is no portrait. The design is typographic only.
- Booking: the client chooses one of the free slots, the adwokat gets an e-mail, and he approves or declines it (section 7).

Still open:

1. Is there a photo of the office?
2. Does he want a domain e-mail address instead of Gmail?
3. Domain: keep `kancelaria.lowicz.pl`?
4. Ask him to check the Google Business profile for the "notariusz" category.
