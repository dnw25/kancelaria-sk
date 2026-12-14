"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export const sections = [
  { href: "/admin/pulpit", label: "Pulpit" },
  { href: "/admin/rezerwacje", label: "Rezerwacje" },
  { href: "/admin/dostepnosc", label: "Dostępność" },
  { href: "/admin/wpisy", label: "Wpisy" },
  { href: "/admin/ustawienia", label: "Ustawienia" },
];

/** Sidebar on desktop, bottom tab bar on phones. */
export function AdminNav({ badge }: { badge: ReactNode }) {
  return <NavLinks path={usePathname()} badge={badge} />;
}

/** The links themselves; also the Suspense fallback before the path is known. */
export function NavLinks({ path, badge }: { path: string; badge?: ReactNode }) {
  return (
    <>
      {sections.map((s) => {
        const current = path.startsWith(s.href);
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={current ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-sm px-3 text-sm lg:justify-between lg:text-[15px] ${
              current ? "bg-green text-white hover:text-white" : "text-green-bar hover:bg-green/50 hover:text-white"
            } ${s.href === "/admin/ustawienia" ? "max-lg:hidden" : ""}`}
          >
            {s.label}
            {s.href === "/admin/rezerwacje" && badge}
          </Link>
        );
      })}
    </>
  );
}
