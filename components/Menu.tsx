"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Contact } from "@/lib/contact";
import { nav } from "@/lib/site";

/** Menu button and full-screen overlay. A modal <dialog> traps focus, closes on Esc and returns focus to the button. */
export function Menu({ contact: c }: { contact: Contact }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-label="Menu"
        aria-haspopup="dialog"
        className="flex h-11 w-12 cursor-pointer flex-col justify-center gap-2 px-1"
      >
        <span className="h-0.5 bg-white" />
        <span className="h-0.5 bg-white" />
        <span className="h-0.5 bg-white" />
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        className="on-green m-0 h-dvh max-h-none w-full max-w-none bg-green-dark p-0 text-white backdrop:bg-transparent"
      >
        <div className="flex h-full flex-col px-4 py-6 md:px-8">
          <div className="flex justify-end">
            <button type="button" onClick={close} aria-label="Zamknij menu" className="h-12 w-12 cursor-pointer text-4xl leading-none">
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <nav aria-label="Menu główne" className="flex flex-1 flex-col justify-center gap-5 pl-[8%] md:pl-[12%]">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} onClick={close} className="font-serif text-3xl text-white hover:text-green-bar md:text-[44px]">
                {item.label}
              </Link>
            ))}
            <Link href="/umow-konsultacje" onClick={close} className="font-serif text-3xl text-white hover:text-green-bar md:text-[44px]">
              Umów konsultację
            </Link>
          </nav>
          <p className="mb-10 pl-[8%] text-base text-on-green md:pl-[12%]">
            {c.street}, {c.city} · {c.hours}
          </p>
        </div>
      </dialog>
    </>
  );
}
