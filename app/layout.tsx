import type { Metadata } from "next";
import { Cormorant_SC, Playfair_Display, Source_Sans_3 } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_SC({ weight: "500", subsets: ["latin", "latin-ext"], variable: "--font-cormorant" });
const playfair = Playfair_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
});
const sourceSans = Source_Sans_3({ weight: ["400", "600"], subsets: ["latin", "latin-ext"], variable: "--font-source-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Adwokat Łowicz – Kamil Skórski | Kancelaria Adwokacka", template: "%s · Adwokat Kamil Skórski, Łowicz" },
  description: "Kancelaria adwokacka w Łowiczu, ul. Zduńska 31 A. Prawo karne, rodzinne, cywilne i administracyjne.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${cormorant.variable} ${playfair.variable} ${sourceSans.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
