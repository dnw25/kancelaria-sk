import type { ReactNode } from "react";

export function AdminTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {sub && <p className="text-text-3">{sub}</p>}
        <h1 className="mt-1 font-serif text-[32px] lg:text-[38px]">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-8 border border-rule bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-6 py-4">
        <h2 className="text-[17px] font-semibold">{title}</h2>
        {aside && <span className="text-sm text-text-3">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

export const smallBtn = "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-sm px-4 text-sm";
export const okBtn = `${smallBtn} bg-green text-white hover:bg-green-dark`;
export const noBtn = `${smallBtn} border border-error bg-white text-error hover:bg-error hover:text-white`;
export const plainBtn = `${smallBtn} border border-ink bg-white text-ink hover:border-green hover:text-green`;
export const input = "h-10 rounded-sm border border-border bg-white px-3 focus:border-green";

export const Loading = () => <p className="text-text-3">Wczytywanie…</p>;
