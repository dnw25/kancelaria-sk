"use client";

import Link from "next/link";
import { ErrorNotice } from "@/components/ErrorNotice";
import { site } from "@/lib/site";

// A plain green band: the full page header reads the contact details on the server, which an error page cannot.
export default function Error({ error }: { error: Error }) {
  return (
    <>
      <header className="on-green bg-green-deep text-white">
        <div className="px-4 py-3.5 md:px-8 md:py-6">
          <Link href="/" className="font-wordmark text-lg tracking-[.06em] text-white hover:text-green-bar md:text-[22px]">
            {site.firm} · {site.person}
          </Link>
        </div>
        <h1 className="mx-auto max-w-page px-5 pt-14 pb-16 font-serif text-4xl leading-[1.1] md:px-15 md:pt-24 md:pb-26 md:text-6xl">Strona chwilowo niedostępna</h1>
      </header>
      <main id="tresc" className="mx-auto w-full max-w-page flex-1 px-5 py-14 md:px-15 md:py-22">
        <ErrorNotice error={error} />
      </main>
    </>
  );
}
