import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { withDefaults } from "@/lib/contact";
import { site } from "@/lib/site";
import { AdminTitle, Card, Loading } from "../ui";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Ustawienia" };

async function Settings() {
  await connection();
  await requireAdmin();
  const contact = withDefaults(await db().contact());
  return (
    <>
      <AdminTitle title="Ustawienia" />
      <Card title="Dane kancelarii" aside={`NIP ${site.nip} · REGON ${site.regon}`}>
        <ContactForm contact={contact} />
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
