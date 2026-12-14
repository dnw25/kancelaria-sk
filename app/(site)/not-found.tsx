import { PageHead } from "@/components/Hero";
import { UpperLink } from "@/components/ui";

// notFound() inside the site pages: the (site) layout already adds the footer.
export default function SiteNotFound() {
  return (
    <>
      <PageHead title="Nie znaleziono strony" />
      <main id="tresc" className="mx-auto w-full max-w-page flex-1 px-5 py-14 md:px-15 md:py-22">
        <p className="mb-7 text-lg text-text-2">Ta strona nie istnieje lub została przeniesiona.</p>
        <UpperLink href="/">Strona główna</UpperLink>
      </main>
    </>
  );
}
