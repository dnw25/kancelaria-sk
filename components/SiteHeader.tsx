import Link from "next/link";
import { telHref } from "@/lib/format";
import { site } from "@/lib/site";
import { Menu } from "./Menu";
import { ButtonLink } from "./ui";

/** Header on the green band. On Start it shows the phone; elsewhere the wordmark. */
export function SiteHeader({ variant }: { variant: "hero" | "page" }) {
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3.5 md:px-8 md:py-6">
      {variant === "hero" ? (
        <a href={telHref(site.phone)} className="text-base tracking-[.04em] text-white hover:text-green-bar">
          {site.phone}
        </a>
      ) : (
        <Link href="/" className="font-wordmark text-lg tracking-[.06em] text-white hover:text-green-bar md:text-[22px]">
          <span className="hidden md:inline">{site.firm} · </span>
          {site.person}
        </Link>
      )}
      <div className="flex items-center gap-7">
        <span className="hidden md:block">
          <ButtonLink href="/umow-konsultacje" variant="outlineLight">Umów konsultację</ButtonLink>
        </span>
        <Menu />
      </div>
    </div>
  );
}
