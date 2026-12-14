import { areas } from "@/content/areas";
import { Tile } from "./ui";

const tones = [1, 2, 3] as const;

/** The five practice areas plus the green booking tile, three per row. */
export function AreaTiles({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3">
      {areas.map((a, i) => (
        <Tile key={a.slug} title={a.short} href={`/zakres-spraw/${a.slug}`} linkLabel="Więcej" tone={tones[i % 3]} headingLevel={headingLevel}>
          {a.summary}
        </Tile>
      ))}
      <Tile title="Konsultacja" href="/umow-konsultacje" linkLabel="Wybierz termin" tone="green" headingLevel={headingLevel}>
        W kancelarii w Łowiczu lub telefonicznie. Wybierz wolny termin, a adwokat potwierdzi go e-mailem.
      </Tile>
    </div>
  );
}
