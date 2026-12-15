import Link from "next/link";
import { telHref } from "@/lib/format";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";

export async function Footer() {
  const c = await getContact();
  return (
    <footer className="on-green bg-green-dark text-on-green-2">
      <div className="mx-auto flex max-w-page flex-wrap items-end justify-between gap-8 px-5 py-14 md:px-15">
        <div>
          <p className="mb-3.5 font-wordmark text-xl tracking-[.06em] text-on-green md:text-2xl">
            {site.firm} · {site.person}
          </p>
          <p className="text-[15px] leading-relaxed">
            {c.street}, {c.city} · t.{" "}
            <a href={telHref(c.phone)} className="text-on-green-2 hover:text-white">{c.phone}</a> · {c.hours}
            <br />
            NIP {site.nip} · REGON {site.regon}
          </p>
        </div>
        <p className="text-[15px] leading-relaxed">
          <Link href="/informacje-prawne" className="text-on-green hover:text-white">Informacje prawne</Link>
          {" · "}
          <Link href="/polityka-prywatnosci" className="text-on-green hover:text-white">Polityka prywatności</Link>
          {" · "}
          <Link href="/admin" className="text-on-green hover:text-white">Panel</Link>
          <br />
          <span className="text-[13px] text-on-green-2">
            Projekt i wykonanie:{" "}
            <a href="https://www.dnw-itservices.com/" target="_blank" rel="noopener" className="text-on-green-2 hover:text-white">.dnw_itservices</a>
          </span>
        </p>
      </div>
    </footer>
  );
}
