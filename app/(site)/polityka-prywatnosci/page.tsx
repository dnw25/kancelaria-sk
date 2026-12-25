import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { Prose } from "@/components/Prose";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Polityka prywatności" };

// Draft based on docs/design-spec.md §11. The adwokat, as the data controller, must approve it before launch.
export default async function PolitykaPrywatnosci() {
  const c = await getContact();
  return (
    <>
      <PageHead title="Polityka prywatności" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        <Prose>
          <h2>Administrator danych</h2>
          <p>
            Administratorem danych osobowych jest Kamil Skórski, prowadzący {site.name}, {c.street}, {c.city},
            tel. {c.phone}, e-mail {c.email}.
          </p>
          <h2>Jakie dane zbieramy i w jakim celu</h2>
          <p>
            Przy zgłoszeniu konsultacji zbieramy imię i nazwisko, numer telefonu, adres e-mail, rodzaj i termin konsultacji,
            a opcjonalnie nazwę strony przeciwnej i krótką wiadomość. Dane służą do umówienia konsultacji (art. 6 ust. 1
            lit. b RODO), sprawdzenia, czy nie zachodzi konflikt interesów, oraz ewentualnej obrony przed roszczeniami
            (art. 6 ust. 1 lit. f RODO).
          </p>
          <h2>Odbiorcy danych</h2>
          <p>
            Dane przetwarzają w naszym imieniu dostawcy usług technicznych: hosting strony (Railway), baza danych (Supabase),
            dostawca poczty e-mail oraz operator SMS (SerwerSMS.pl), przez którego wysyłamy potwierdzenie terminu. Dane są przechowywane na serwerach w Unii Europejskiej.
          </p>
          {process.env.TURNSTILE_SITE_KEY && (
            <p>
              Formularz rezerwacji chroni przed botami usługa Cloudflare Turnstile. Przy wysyłaniu zgłoszenia Cloudflare
              przetwarza adres IP i dane techniczne przeglądarki.
            </p>
          )}
          <h2>Jak długo przechowujemy dane</h2>
          <ul>
            <li>zgłoszenia odrzucone lub niepotwierdzone: 30 dni,</li>
            <li>konsultacje, po których nie doszło do współpracy: 12 miesięcy.</li>
          </ul>
          <h2>Twoje prawa</h2>
          <p>
            Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przeniesienia
            oraz wniesienia sprzeciwu. Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.
          </p>
          <h2>Pliki cookies</h2>
          <p>
            Strona publiczna nie używa plików cookies wymagających zgody. Nie korzystamy z narzędzi reklamowych ani z
            Google Analytics. Pliki cookies niezbędne do logowania są używane wyłącznie w panelu kancelarii.
          </p>
        </Prose>
      </main>
    </>
  );
}
