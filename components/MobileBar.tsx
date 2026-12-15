import Link from "next/link";
import { telHref } from "@/lib/format";
import { getContact } from "@/lib/contact";

/** Sticky bottom bar on phones: call or book. */
export async function MobileBar() {
  const c = await getContact();
  const cls = "flex items-center justify-center text-sm font-semibold uppercase tracking-[.04em]";
  return (
    <nav aria-label="Szybki kontakt" className="fixed inset-x-0 bottom-0 z-10 grid h-18 grid-cols-2 gap-2 border-t border-rule bg-white p-3 lg:hidden">
      <a href={telHref(c.phone)} className={`${cls} border border-green text-green`}>Zadzwoń</a>
      <Link href="/umow-konsultacje" className={`${cls} bg-green text-white hover:text-white`}>Umów konsultację</Link>
    </nav>
  );
}
