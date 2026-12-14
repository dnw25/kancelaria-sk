import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kancelaria Adwokacka Adwokat Kamil Skórski",
  description: "Kancelaria adwokacka w Łowiczu, ul. Zduńska 31 A.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
