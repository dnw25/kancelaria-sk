import Link from "next/link";
import { site } from "@/lib/site";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Logowanie" };

export default function Logowanie() {
  return (
    <>
      <header className="on-green bg-green-deep text-white">
        <div className="mx-auto flex h-18 max-w-275 items-center px-5 md:px-10">
          <Link href="/" className="font-wordmark text-lg tracking-[.06em] text-white">{site.firm}</Link>
        </div>
      </header>
      <main id="tresc" className="mx-auto w-full max-w-110 flex-1 px-5 py-16">
        <h1 className="mb-8 font-serif text-[34px]">Logowanie do panelu</h1>
        <LoginForm />
      </main>
    </>
  );
}
