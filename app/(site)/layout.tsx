import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#tresc" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:bg-white focus:p-3">
        Przejdź do treści
      </a>
      <div className="flex flex-1 flex-col pb-18 lg:pb-0">
        <div className="flex-1">{children}</div>
        <Footer />
      </div>
      <MobileBar />
    </>
  );
}
