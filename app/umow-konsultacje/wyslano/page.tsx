import { Suspense } from "react";
import { UpperLink } from "@/components/ui";
import { formatSlot } from "@/lib/format";

async function Confirmation({ searchParams }: { searchParams: PageProps<"/umow-konsultacje/wyslano">["searchParams"] }) {
  const { termin } = await searchParams;
  const date = typeof termin === "string" ? new Date(termin) : null;
  return (
    <p className="mb-3 text-lg leading-relaxed md:text-[19px]">
      {date && !isNaN(date.getTime()) ? `Prośba o konsultację: ${formatSlot(date)}.` : "Prośba o konsultację została zapisana."}
    </p>
  );
}

export default function Wyslano(props: PageProps<"/umow-konsultacje/wyslano">) {
  return (
    <div className="max-w-170 pt-6">
      <h1 className="mb-4 font-serif text-[34px] leading-tight md:text-[44px]">Dziękujemy. Prośba została wysłana.</h1>
      <Suspense>
        <Confirmation searchParams={props.searchParams} />
      </Suspense>
      <p className="mb-8 text-[17px] leading-relaxed text-text-2">
        Potwierdzimy termin e-mailem, zwykle w ciągu jednego dnia roboczego. W wiadomości znajdziesz link, aby sprawdzić lub
        odwołać wizytę.
      </p>
      <UpperLink href="/">Wróć na stronę główną</UpperLink>
    </div>
  );
}
