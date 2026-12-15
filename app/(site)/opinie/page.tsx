import type { Metadata } from "next";
import { PageHead } from "@/components/Hero";
import { Reviews } from "@/components/Reviews";

export const metadata: Metadata = {
  title: "Opinie",
  description: "Ocena Kancelarii Adwokackiej adwokata Kamila Skórskiego w Google.",
};

export default function Opinie() {
  return (
    <>
      <PageHead title="Opinie" crumbs={[{ href: "/", label: "Start" }]} />
      <main id="tresc">
        {/* Review texts stay off until the adwokat confirms the bar rules allow them (client consent). */}
        <Reviews showTexts={false} />
      </main>
    </>
  );
}
