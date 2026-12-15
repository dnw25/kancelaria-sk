"use client";

import { ErrorNotice } from "@/components/ErrorNotice";
import { PageHead } from "@/components/Hero";

export default function Error({ error }: { error: Error }) {
  return (
    <>
      <PageHead title="Strona chwilowo niedostępna" />
      <main id="tresc" className="mx-auto w-full max-w-page flex-1 px-5 py-14 md:px-15 md:py-22">
        <ErrorNotice error={error} />
      </main>
    </>
  );
}
