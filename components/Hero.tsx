import { telHref } from "@/lib/format";
import { site } from "@/lib/site";
import { ChevronDown } from "./icons";
import { SiteHeader } from "./SiteHeader";

const lines = "bg-green-deep bg-[linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-size-[98px_100%] md:bg-size-[240px_100%]";

/** Full-screen green field with the centred small-caps wordmark (Start only). */
export function Hero({ nextId }: { nextId: string }) {
  return (
    <header className={`on-green flex h-[80dvh] min-h-120 flex-col text-white md:h-dvh md:max-h-215 ${lines}`}>
      <SiteHeader variant="hero" />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center md:gap-4.5">
        <h1 className="font-wordmark text-[32px] leading-tight tracking-[.06em] md:text-[46px]">{site.firm}</h1>
        <p className="font-wordmark text-[19px] tracking-[.06em] text-on-green md:text-2xl">{site.person} · Łowicz</p>
      </div>
      <div className="mb-16 grid grid-cols-[1fr_auto_1fr] items-center px-4 md:mb-18 md:px-8">
        <span />
        <a href={`#${nextId}`} aria-label="Przewiń w dół" className="p-2 text-white hover:text-green-bar">
          <ChevronDown />
        </a>
        <a href={telHref(site.phone)} className="justify-self-end text-base tracking-[.04em] text-white hover:text-green-bar">
          {site.phone}
        </a>
      </div>
    </header>
  );
}

/** Green band for inner pages: header, optional breadcrumb, H1. */
export function PageHead({ title, crumbs = [] }: { title: string; crumbs?: { href: string; label: string }[] }) {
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
      </div>
    </header>
  );
}
