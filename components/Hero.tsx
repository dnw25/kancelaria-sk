import { telHref } from "@/lib/format";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";
import { ChevronDown } from "./icons";
import { SiteHeader } from "./SiteHeader";

const lines = "bg-green-deep bg-[linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-size-[98px_100%] md:bg-size-[240px_100%]";

/** Full-screen green field (Start only): the Adwokatura Polska sign, the small-caps wordmark and the phone, centred. */
export async function Hero({ nextId }: { nextId: string }) {
  const c = await getContact();
  return (
    <header className={`on-green flex h-[80dvh] min-h-120 flex-col text-white md:h-dvh md:max-h-215 ${lines}`}>
      <SiteHeader variant="hero" />
      <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG, used unchanged as the sign's rules require */}
        <img src={site.adwokaturaLogo} alt="Adwokatura Polska" className="mb-8 h-24 w-auto md:mb-10 md:h-32" />
        <h1 className="font-wordmark text-[32px] leading-tight tracking-[.06em] md:text-[46px]">{site.firm}</h1>
        <p className="mt-3 font-wordmark text-[19px] tracking-[.06em] text-on-green md:mt-4 md:text-2xl">{site.person} · Łowicz</p>
        <a href={telHref(c.phone)} className="mt-2 font-wordmark text-[19px] tracking-[.06em] text-on-green hover:text-white md:text-2xl">
          {c.phone}
        </a>
      </div>
      <a href={`#${nextId}`} aria-label="Przewiń w dół" className="mb-16 self-center p-2 text-white hover:text-green-bar md:mb-18">
        <ChevronDown />
      </a>
    </header>
  );
}

/** Green band for inner pages: header, optional breadcrumb, H1. */
export function PageHead({ title, lead, crumbs = [] }: { title: string; lead?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <header className={`on-green text-white ${lines}`}>
      <SiteHeader variant="page" />
      <div className="mx-auto max-w-page px-5 pt-14 pb-16 md:px-15 md:pt-24 md:pb-26">
        {crumbs.length > 0 && (
          <nav aria-label="Ścieżka" className="mb-5 text-[15px] text-on-green">
            {crumbs.map((c, i) => (
              <span key={c.href}>
                {i > 0 && " / "}
                <a href={c.href} className="text-on-green hover:text-white">{c.label}</a>
              </span>
            ))}
          </nav>
        )}
        <h1 className="max-w-205 font-serif text-4xl leading-[1.1] md:text-6xl">{title}</h1>
        {lead && <p className="mt-5 text-lg text-on-green md:text-xl">{lead}</p>}
      </div>
    </header>
  );
}
