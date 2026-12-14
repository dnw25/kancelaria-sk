import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel kancelarii" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="flex flex-1 flex-col text-[15px]">{children}</div>;
}
