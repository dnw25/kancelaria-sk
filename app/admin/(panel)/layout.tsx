import Link from "next/link";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../logowanie/actions";
import { AdminNav, NavLinks } from "./AdminNav";

async function PendingBadge() {
  if (!(await currentAdmin())) return null;
  const n = (await db().listBookings({ statuses: ["pending"] })).length;
  return n ? <span className="rounded-full bg-green px-2 text-xs font-semibold text-white" aria-label={`${n} do potwierdzenia`}>{n}</span> : null;
}

export default function Panel({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="on-green bg-green-dark lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:gap-1 lg:px-4 lg:py-6">
        <div className="hidden px-3 pb-6 text-white lg:block">
          <p className="font-wordmark text-xl leading-tight tracking-[.06em]">Kancelaria Adwokacka</p>
          <p className="text-sm text-on-green-2">Panel</p>
        </div>
        <nav aria-label="Panel" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 gap-1 bg-green-dark p-1.5 lg:static lg:flex lg:flex-col lg:gap-1 lg:p-0">
          <Suspense fallback={<NavLinks path="" />}>
            <AdminNav badge={<Suspense><PendingBadge /></Suspense>} />
          </Suspense>
        </nav>
        <div className="flex items-center justify-between px-4 py-2 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-1 lg:p-0">
          <Link href="/" className="flex min-h-11 items-center px-3 text-green-bar hover:text-white">Zobacz stronę</Link>
          <Link href="/admin/ustawienia" className="flex min-h-11 items-center px-3 text-green-bar hover:text-white lg:hidden">Ustawienia</Link>
          <form action={logout}>
            <button type="submit" className="flex min-h-11 w-full cursor-pointer items-center px-3 text-green-bar hover:text-white">Wyloguj</button>
          </form>
        </div>
      </aside>
      <main id="tresc" className="min-w-0 flex-1 px-5 pt-8 pb-24 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
