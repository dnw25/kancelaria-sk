"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";
import { telHref } from "@/lib/format";

/** Shown by error.tsx boundaries when a page cannot load its data (e.g. the database is down). */
export function ErrorNotice({ error }: { error: Error }) {
  useEffect(() => console.error(error), [error]);
  return (
    <p className="text-lg text-text-2">
      Nie udało się wczytać tej strony. Spróbuj ponownie za chwilę lub zadzwoń: <a href={telHref(site.phone)}>{site.phone}</a>.
    </p>
  );
}
