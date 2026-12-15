import Link from "next/link";
import { getContact } from "@/lib/contact";
import { site } from "@/lib/site";
import { Menu } from "./Menu";
import { ButtonLink } from "./ui";

/** Header on the green band. On Start the hero carries the name, so the left side stays empty; elsewhere the wordmark. */
export async function SiteHeader({ variant }: { variant: "hero" | "page" }) {
  const c = await getContact();
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3.5 md:px-8 md:py-6">
      {variant === "hero" ? (
        <span />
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
        <Menu contact={c} />
      </div>
    </div>
  );
}
