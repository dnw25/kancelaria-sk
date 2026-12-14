import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin, usesSupabaseAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatSlot } from "@/lib/format";
import { site } from "@/lib/site";
import { deletePersonData } from "../actions";
import { AdminTitle, Card, input, Loading, noBtn, plainBtn } from "../ui";

export const metadata = { title: "Ustawienia" };

async function Settings({ searchParams }: { searchParams: PageProps<"/admin/ustawienia">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const sp = await searchParams;
  const email = typeof sp.email === "string" ? sp.email.trim().toLowerCase() : "";
  const found = email ? (await db().listBookings({})).filter((b) => b.email.toLowerCase() === email) : [];
  return (
    <>
      <AdminTitle title="Ustawienia" />
      <Card title="Dane kancelarii">
        <dl className="grid grid-cols-[140px_minmax(0,1fr)] gap-x-4 gap-y-2 px-6 py-5 [&_dt]:text-text-3">
          <dt>Adres</dt><dd>{site.street}, {site.city}</dd>
          <dt>Telefon</dt><dd>{site.phone}</dd>
          <dt>E-mail</dt><dd>{site.email}</dd>
          <dt>Godziny</dt><dd>{site.hours}</dd>
        </dl>
        <p className="px-6 pb-5 text-sm text-text-3">Zmiany tych danych wprowadza osoba prowadząca stronę (plik lib/site.ts).</p>
      </Card>
      <Card title="Konto">
        <p className="px-6 py-5">
          {usesSupabaseAuth()
            ? "Logowanie wymaga hasła i kodu z aplikacji uwierzytelniającej. Hasło zmienisz przez „Nie pamiętam hasła” w Supabase Auth."
            : "Tryb testowy: konto lokalne bez Supabase."}
        </p>
      </Card>
      <Card title="RODO: dane jednej osoby">
        <form className="flex flex-wrap items-end gap-3 px-6 py-5">
          <label className="flex flex-col gap-1">Adres e-mail klienta<input type="email" name="email" defaultValue={email} required className={`${input} w-72`} /></label>
          <button className={plainBtn}>Szukaj</button>
        </form>
        {typeof sp.usunieto === "string" && <p role="status" className="px-6 pb-5 text-success">Usunięto dane: {sp.usunieto}.</p>}
        {email && (
          <div className="border-t border-rule px-6 py-5">
            {found.length === 0 ? (
              <p className="text-text-3">Brak rezerwacji dla tego adresu.</p>
            ) : (
              <>
                <ul className="mb-4 list-disc pl-6">
                  {found.map((b) => <li key={b.id}>{formatSlot(new Date(b.starts_at))}: {b.name}, {b.phone}, {b.status}</li>)}
                </ul>
                <details>
                  <summary className={`${noBtn} list-none`}>Usuń wszystkie dane tej osoby</summary>
                  <form action={deletePersonData} className="mt-3 flex items-center gap-3">
                    <input type="hidden" name="email" value={email} />
                    <span>Usunięcie jest nieodwracalne.</span>
                    <button className={noBtn}>Tak, usuń</button>
                  </form>
                </details>
              </>
            )}
          </div>
        )}
      </Card>
    </>
  );
}

export default function Ustawienia(props: PageProps<"/admin/ustawienia">) {
  return (
    <Suspense fallback={<Loading />}>
      <Settings searchParams={props.searchParams} />
    </Suspense>
  );
}
