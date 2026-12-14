import Link from "next/link";
import { site } from "@/lib/site";

export const metadata = { title: "Umów konsultację" };

export default function BookingLayout({ children }: LayoutProps<"/umow-konsultacje">) {
  return (
    <>
      <header className="on-green bg-green-deep text-white">
        <div className="mx-auto flex h-18 max-w-275 items-center justify-between gap-4 px-5 md:px-10">
          <Link href="/" className="font-wordmark text-lg tracking-[.06em] text-white hover:text-green-bar md:text-[21px]">
            <span className="hidden md:inline">{site.firm} · </span>
            {site.person}
          </Link>
          <Link href="/" className="text-[15px] text-on-green hover:text-white">Wróć do strony</Link>
        </div>
        <div className="flex min-h-13 items-center bg-green-bar">
          <p className="mx-auto w-full max-w-275 px-5 text-[15px] uppercase tracking-[.03em] text-green-dark md:px-10">Umów konsultację</p>
        </div>
      </header>
      <main id="tresc" className="mx-auto w-full max-w-275 flex-1 px-5 pt-10 pb-24 md:px-10 md:pt-14">
        {children}
      </main>
    </>
  );
}
