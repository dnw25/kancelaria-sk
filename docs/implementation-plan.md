# Implementation plan: Kancelaria Adwokacka Adwokat Kamil Skórski

Status: plan for review (14.12.2026)
Source of truth for the design: `docs/design-spec.md`. Sections 4.6 and 4.7 replace older look and copy rules. Visual reference: the UI mockups canvas. The mockups decide when the spec and the mockups disagree on layout.
Working rules: `CLAUDE.md` (Karpathy guidelines). Keep it simple, make surgical changes, and check every phase against its own "Done when" list.

---

## 0. Decisions this plan relies on

| Topic | Decision |
|---|---|
| Stack | Next.js 16 (App Router, TypeScript), Supabase (Postgres, Auth, Storage), Vercel |
| Next.js version | The newest 16.x patch, including the December 2026 security release |
| Hosting region | Supabase `eu-central-1` (Frankfurt), Vercel functions `fra1` |
| E-mail | Resend (EU region). Requires the kancelaria's own domain, see 9.1 |
| Styling | Tailwind CSS, with the tokens from spec §13 in the theme. No component library |
| Fonts | `next/font/google`: Cormorant SC, Playfair Display, Source Sans 3 (latin-ext) |
| Rich text | Tiptap. Posts are stored as JSON and rendered on the server |
| Language | Polish only. No i18n framework in v1 |
| Bookings | The client chooses a free slot. The adwokat gets an e-mail and approves or declines. Expires after 48 h |
| Consultations | In the office or by phone. No video. All paid. No prices shown, no online payment |
| Content | No portrait or photos. Notatki are public legal notes, filed under the news section |
| Analytics | None in v1, or Vercel Web Analytics (cookieless). No cookie banner |

## 1. Repository layout

```
app/
  (site)/                    public pages, shared header and footer
    page.tsx                 Start
    zakres-spraw/[slug]/     practice area pages (static, from content/areas.ts)
    o-kancelarii/  honorarium/  kontakt/  informacje-prawne/  polityka-prywatnosci/
    aktualnosci/  aktualnosci/[slug]/
    umow-konsultacje/        booking flow (client component, 4 steps)
    umow-konsultacje/wyslano/
    wizyta/[token]/          the client views or cancels a booking
  admin/
    logowanie/               login + TOTP
    (panel)/pulpit/  rezerwacje/  dostepnosc/  wpisy/  wpisy/[id]/  ustawienia/
  api/cron/                  expiry, reminders, retention (Vercel Cron)
lib/
  supabase/                  server, browser and service-role clients
  slots.ts                   free-slot calculation (pure function)
  email/                     templates + send()
  format.ts                  Polish dates, phone numbers, non-breaking spaces after one-letter words
content/areas.ts             the five practice areas (text from spec §1)
supabase/migrations/         SQL migrations
tests/                       unit (Vitest) and e2e (Playwright)
```

Practice-area texts, the Honorarium page and the legal pages are files in the repo, not database rows. Only news and notes, bookings, availability and settings live in Supabase. That keeps the CMS small.

---

## 2. Phases

Each phase is one PR to `main`, kept small enough to review in one sitting.

### Phase 0: Adopt the scaffold

A separate thread is scaffolding Next.js + Supabase on the MacBook (`~/Projects/kancelaria-sk`). It has not been pushed yet.

1. Push the scaffold to its own branch, then check it against section 0: Next.js 16 with the latest patch, TypeScript, App Router, Tailwind, ESLint. Fix any mismatch in that PR rather than starting again.
2. Add Vitest and Playwright. Add `.env.example` with variable names only, no values.
3. Create the Supabase project in `eu-central-1`. Link the Vercel project and set its function region to `fra1`.
4. CI (GitHub Actions): `lint`, `typecheck`, `vitest`, `build`, and the **notary guard**: a case-insensitive grep for `notariusz|notarialn` across `app/`, `content/`, `lib/` and the built HTML. It fails the build on any match.

**Done when:** a Vercel preview deploys, CI is green, and the notary guard fails on a test string and passes without it.

### Phase 1: Design tokens and layout shell

1. Put the tokens from spec §13 in the Tailwind theme, and load the three fonts through `next/font`.
2. Header for inner pages, the full-screen hero header for Start, a full-screen menu overlay (focus trap, Esc to close), footer, and the mobile bottom bar (Zadzwoń / Umów konsultację).
3. Base components: label bar with its "Zobacz więcej" block, tile, uppercase link, buttons, form field, callout.
4. `format.ts` helpers, with unit tests.

**Done when:** a `/_styleguide` page (dev only) shows every component at 1440 px and 390 px and matches the mockups. axe reports no contrast or landmark errors.

### Phase 2: Public static pages

1. Start: hero, Zakres spraw tiles plus the booking tile, the Aktualności row (empty for now), the O kancelarii and Honorarium columns, footer.
2. The five practice-area pages, from `content/areas.ts`.
3. O kancelarii, Honorarium (no prices), Kontakt (static map image plus a Google Maps link), Informacje prawne, Polityka prywatności (text to be supplied, see 9.2).
4. Metadata for each page, JSON-LD (`LegalService`, `Person`), `sitemap.xml`, `robots.txt`.
5. 301 redirects from `/zakres-spraw/`, `/honorarium/` and `/kontakt/` on the old site.

**Done when:** Lighthouse scores 95 or more in all four categories on Start and one area page (mobile). The notary guard passes. All copy follows spec §4.7.

### Phase 3: Database and security

1. Migrations for the tables in spec §14: `consultation_types` (office 60 min, phone 30 min, no price column), `availability_rules`, `availability_exceptions`, `bookings`, `posts`, `settings`, `audit_log`.
2. A partial unique index on `bookings(starts_at)` where `status in ('pending','confirmed')`, to prevent double booking.
3. Row Level Security on every table. The anon role may only read published `posts`. Free slots come from a server function, never from `bookings` directly. Only the authenticated adwokat can do anything else.
4. Seed the weekly schedule Mon–Fri 9:30–18:00 and the two consultation types.

**Done when:** RLS tests show that an anon client cannot read `bookings`, `settings` or `audit_log`, and that a second insert for the same slot fails.

### Phase 4: Slot engine

`lib/slots.ts` is a pure function. It takes the rules, exceptions, active bookings, consultation type, the booking window (24 h to 8 weeks), Polish public holidays and "now", and returns the free slots. All times are Europe/Warsaw.

**Done when:** unit tests cover a normal day, the buffer between consultations, blocked days, blocked hours, extra hours on a weekend, a public holiday, the window limits, and the days the clocks change (28.03.2027 and 31.10.2027).

### Phase 5: Client booking flow

1. `/umow-konsultacje`: the four steps from the mockups (rodzaj, termin, dane, podsumowanie). Each step has its own URL state, so the back button works.
2. A server action submits the request. It validates with zod, checks a honeypot field and rate-limits by IP, then inserts a `pending` booking. If the slot was taken in the meantime, it returns "Ten termin został właśnie zajęty" and the client goes back to step 2.
3. `/umow-konsultacje/wyslano`, and e-mails to the client ("prośba przyjęta", with a link to `/wizyta/[token]`) and to the adwokat ("nowa prośba", with a link to the admin panel).
4. `/wizyta/[token]`: shows the booking. Cancelling is possible up to 24 h before the consultation; later than that, the page shows the phone number. Only a hash of the token is stored.

**Done when:** a Playwright test books a slot from end to end, sees the confirmation page and finds both e-mails in the test outbox. A second client cannot take the same slot. The calendar works with the keyboard alone.

### Phase 6: Admin panel

1. Login: e-mail and password, then **TOTP required** (Supabase MFA enrolment on first login). No sign-up. Sessions end after 12 h of inactivity.
2. Pulpit: pending requests with Potwierdź and Odrzuć buttons, then today's and tomorrow's consultations.
3. Rezerwacje: tabs by status, a detail drawer with an internal note, and the actions confirm, decline, reschedule and mark as held or no-show. Every action writes `audit_log` and sends the matching e-mail (confirmation with an .ics file, decline without a reason, or a reschedule proposal).
4. Dostępność: the weekly schedule editor, the exceptions calendar (block a day, block hours, add hours, drag across days for a range), a warning when blocking a day that has confirmed bookings, and the "Tak widzą to klienci" preview, which reuses `lib/slots.ts`.
5. Wpisy: list and editor (Tiptap: H2, H3, bold, italic, link, lists, quote, image). Type Aktualność or Notatka, with an area of law for notes. Draft, publish and schedule. Soft warnings for banned words (§10, §4.7, and `notariusz`).
6. Ustawienia: office details, consultation types, previews of the e-mail templates, password and 2FA, and the RODO tool to export or delete one person's data.

**Done when:** Playwright covers login with TOTP, confirming a pending booking (the client gets the e-mail), blocking a day (the slot disappears from the public calendar), and publishing a note (it appears on `/aktualnosci` and the Start page).

### Phase 7: News pages

`/aktualnosci` with filters (Wszystkie, Aktualności, Notatki, and the area of law), 10 posts per page; the single post page with "Stan prawny na dzień" and the not-legal-advice notice; the latest three posts on Start; the notes for an area on its practice-area page.

**Done when:** published, draft and scheduled posts each show or hide correctly. The pages are statically regenerated when a post is published.

### Phase 8: Scheduled jobs

Vercel Cron, each run checked with `CRON_SECRET`:
- hourly: expire `pending` requests older than 48 h, release the slot, and e-mail the client;
- daily at 8:00 Warsaw time: reminders for consultations in the next 24 h;
- daily: RODO retention (delete declined and expired requests after 30 days, and past bookings of non-clients after 12 months).

**Done when:** unit tests with a fixed clock show each job acting only on the rows it should.

### Phase 9: Launch

1. Content and accounts (see 9.1–9.2).
2. Accessibility pass: axe on every page, plus a keyboard-only and screen-reader (VoiceOver) run of the booking flow.
3. Move the domain to Vercel, set the 301 redirects, submit the sitemap in Google Search Console.
4. Fix the "notariusz" category on the Google Business profile (the adwokat does this himself).

**Done when:** production passes the Phase 2 and Phase 5 checks again.

---

## 9. Needed from DNW / the adwokat

### 9.1 Before Phase 5 (e-mail)
- A domain e-mail address (for example kontakt@…), and access to DNS for the domain, so Resend can send from it.
- Confirm the domain: keep `kancelaria.lowicz.pl`?

### 9.2 Before launch
- His approval of all page copy, in particular the bio on O kancelarii.
- The text of the privacy policy and Informacje prawne (drafts can be prepared; he is the data controller and should approve them), and the name of his OC insurer.
- Payment details to put in the confirmation e-mail for phone consultations.
- Optionally, a photo of the office.

## 10. Out of scope for v1

Online payments, video consultations, an English version, testimonials, a newsletter, a client portal with documents.
