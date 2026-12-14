import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronRight } from "./icons";

/** Pale green section bar with an optional solid green "Zobacz więcej" block (WLRK style). */
export function LabelBar({ label, href, linkLabel = "Zobacz więcej", id }: { label: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div id={id} className="flex min-h-14 items-stretch justify-between bg-green-bar">
      <h2 className="flex items-center px-5 text-[13px] uppercase tracking-[.03em] text-green-dark md:px-15 md:text-[15px]">{label}</h2>
      {href && (
        <Link href={href} className="flex items-center gap-2.5 bg-green px-4.5 text-[13px] uppercase tracking-[.03em] text-white hover:bg-green-dark hover:text-white md:px-13 md:text-[15px]">
          {linkLabel} <ChevronRight />
        </Link>
      )}
    </div>
  );
}

const tileBg = { 1: "bg-tint-1", 2: "bg-tint-2", 3: "bg-tint-3", green: "bg-green text-white on-green" } as const;

/** One panel in a row of three. `tone="green"` is the booking call to action. */
export function Tile({ title, children, href, linkLabel, tone = 1, as: Tag = "div", headingLevel = 2 }: {
  title: string;
  children?: ReactNode;
  href: string;
  linkLabel: string;
  tone?: keyof typeof tileBg;
  as?: "div" | "article";
  headingLevel?: 2 | 3;
}) {
  const H = `h${headingLevel}` as const;
  const green = tone === "green";
  return (
    <Tag className={`flex flex-col md:min-h-85 gap-4.5 px-5 py-8 md:px-15 md:py-16 ${tileBg[tone]}`}>
      <H className="font-serif text-[25px] leading-tight md:text-[34px]">{title}</H>
      {children && <div className={`text-base leading-normal md:text-lg ${green ? "text-green-bar" : "text-text-2"}`}>{children}</div>}
      <UpperLink href={href} className={`mt-auto ${green ? "text-white hover:text-white" : ""}`}>{linkLabel}</UpperLink>
    </Tag>
  );
}

/** Small uppercase green link, e.g. "Więcej ›". */
export function UpperLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[.04em] text-green underline-offset-4 hover:underline ${className}`}>
      {children} <span aria-hidden="true">›</span>
    </Link>
  );
}

const btn = {
  primary: "bg-green text-white hover:bg-green-dark hover:text-white",
  secondary: "border border-ink text-ink hover:border-green hover:text-green",
  outlineLight: "border border-white/70 text-white hover:bg-white hover:text-green-deep",
};

const btnBase = "inline-flex min-h-11 items-center justify-center rounded-sm px-6 text-[15px] uppercase tracking-[.06em] transition-colors";

export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: keyof typeof btn }) {
  return <Link {...props} className={`${btnBase} ${btn[variant]} ${className}`} />;
}

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: keyof typeof btn }) {
  return <button {...props} className={`${btnBase} cursor-pointer disabled:opacity-50 ${btn[variant]} ${className}`} />;
}

/** Label above, 48 px field, error below linked through aria-describedby. */
export function Field({ id, label, error, hint, ...input }: ComponentProps<"input"> & { id: string; label: string; error?: string; hint?: string }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-sm text-text-3">{hint}</p>}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-12 rounded-sm border bg-white px-3 text-base focus:border-green ${error ? "border-error" : "border-border"}`}
        {...input}
      />
      {error && <p id={`${id}-error`} className="text-sm text-error">{error}</p>}
    </div>
  );
}

/** Quiet notice on a pale tint, e.g. "nie stanowi porady prawnej". */
export function Callout({ children }: { children: ReactNode }) {
  return <div className="bg-tint-1 px-6 py-5 text-base leading-relaxed text-text-2">{children}</div>;
}
