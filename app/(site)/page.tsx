import { Hero } from "@/components/Hero";
import { LabelBar } from "@/components/ui";

export default function Start() {
  return (
    <>
      <Hero nextId="tresc" />
      <main id="tresc">
        <LabelBar label="Zakres spraw" href="/zakres-spraw" linkLabel="Zobacz wszystkie" />
      </main>
    </>
  );
}
