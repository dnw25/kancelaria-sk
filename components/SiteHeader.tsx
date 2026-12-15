import Link from "next/link";
import { site } from "@/lib/site";
import { Menu } from "./Menu";
import { ButtonLink } from "./ui";

/** Header on the green band. On Start it shows the Adwokatura Polska sign; elsewhere the wordmark. */
export function SiteHeader({ variant }: { variant: "hero" | "page" }) {
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3.5 md:px-8 md:py-6">
      {variant === "hero" ? (
        <div>
          {site.adwokaturaLogo && (
            // eslint-disable-next-line @next/next/no-img-element -- a small SVG, used unchanged as the sign's rules require
            <img src={site.adwokaturaLogo} alt="Adwokatura Polska" className="h-12 w-auto md:h-16" />
          )}
        </div>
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
