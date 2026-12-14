import type { ReactNode } from "react";

/** Reading column for text pages. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-15 md:py-22">
      <div className="max-w-measure text-[17px] leading-[1.65] text-text-2 [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:font-serif [&_h2]:text-[28px] [&_h2]:leading-tight [&_h2]:text-ink md:[&_h2]:text-[34px] [&_h2:first-child]:mt-0 [&_li]:mb-2 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:underline [&_a]:underline-offset-3 [&_dt]:text-sm [&_dt]:text-text-3 [&_dd]:mb-4 [&_dd]:text-ink">
        {children}
      </div>
    </div>
  );
}
