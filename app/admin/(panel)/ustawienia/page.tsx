import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { site } from "@/lib/site";
import { AdminTitle, Card, Loading } from "../ui";

export const metadata = { title: "Ustawienia" };

async function Settings() {
  await connection();
  await requireAdmin();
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
    </>
  );
}

export default function Ustawienia() {
  return (
    <Suspense fallback={<Loading />}>
      <Settings />
    </Suspense>
  );
}
