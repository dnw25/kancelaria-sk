"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useMemo, useState } from "react";
import { Button, Field } from "@/components/ui";
import { areas } from "@/content/areas";
import { formatSlot, formatTime } from "@/lib/format";
import type { Contact } from "@/lib/contact";
import { site } from "@/lib/site";
import { submitBooking, type SubmitState } from "./actions";
import { Calendar } from "./Calendar";
import { Turnstile } from "./Turnstile";

type TypeWithSlots = { slug: string; name: string; mode: "office" | "phone"; durationMin: number; slots: string[] };
type Details = { name: string; phone: string; email: string; opposing: string; note: string; privacy: boolean };

const TITLES = ["Rodzaj konsultacji", "Termin", "Twoje dane", "Podsumowanie"];
const warsawDay = (isoTs: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw" }).format(new Date(isoTs));
const dayTitle = (date: string) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

/**
 * Four-step booking. The step, type, area and chosen time live in the URL (so the back button works);
 * personal details stay in component state and never go into the URL.
 */
export function BookingFlow({ types, contact: c, siteKey }: { types: TypeWithSlots[]; contact: Contact; siteKey: string | null }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const step = Math.min(4, Math.max(1, Number(params.get("krok")) || 1));
  const type = types.find((t) => t.slug === params.get("rodzaj"));
  const area = params.get("dziedzina") ?? "";
  const termin = params.get("termin");

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    router.push(`${pathname}?${next}`, { scroll: false });
  };

  const [details, setDetails] = useState<Details>({ name: "", phone: "", email: "", opposing: "", note: "", privacy: false });
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState<SubmitState, FormData>(submitBooking, {});

  const slotDays = useMemo(() => new Set((type?.slots ?? []).map(warsawDay)), [type]);
  const [day, setDay] = useState<string | null>(termin ? warsawDay(termin) : null);
  const daySlots = (type?.slots ?? []).filter((s) => day && warsawDay(s) === day);

  // A step can only be shown once the earlier ones are filled in.
  const reachable = step === 1 || (step === 2 && type) || (step >= 3 && type && termin && type.slots.includes(termin));
  const shown = reachable ? step : type ? 2 : 1;
  const detailsMissing = !details.name || !details.phone || !details.email || !details.privacy;
  const current = shown === 4 && detailsMissing ? 3 : shown;

  const validateDetails = () => {
    const e: Record<string, string> = {};
    if (details.name.trim().length < 3) e.name = "Podaj imię i nazwisko.";
    if (!/^\+?[\d\s-]{9,20}$/.test(details.phone.trim())) e.phone = "Podaj numer telefonu, np. 600 100 200.";
    if (!/^\S+@\S+\.\S+$/.test(details.email.trim())) e.email = "Podaj poprawny adres e-mail.";
    if (!details.privacy) e.privacy = "Potwierdź, że znasz Politykę prywatności.";
    setLocalErrors(e);
    return Object.keys(e).length === 0;
  };
  const errors = { ...state.fieldErrors, ...localErrors };

  return (
    <div>
      <h1 className="mt-3 mb-2 font-serif text-[34px] md:text-[44px]">{TITLES[current - 1]}</h1>
      <p className="mb-5 text-[15px] text-text-3">Krok {current} z 4</p>
      <div aria-hidden="true" className="mb-12 grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-0.75 ${i <= current ? "bg-green" : "bg-rule"}`} />
        ))}
      </div>

      {current === 1 && (
        <div>
          <fieldset>
            <legend className="mb-5 text-[17px]">Wybierz rodzaj konsultacji</legend>
            <div className="grid max-w-190 gap-5 sm:grid-cols-2">
              {types.map((t) => (
                <label
                  key={t.slug}
                  className={`flex cursor-pointer flex-col gap-2 rounded-sm bg-white p-7 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-green ${
                    type?.slug === t.slug ? "border-2 border-green" : "border border-border"
                  }`}
                >
                  <input type="radio" name="rodzaj" value={t.slug} checked={type?.slug === t.slug} onChange={() => go({ rodzaj: t.slug, termin: null })} className="sr-only" />
                  <span className="font-serif text-[26px]">{t.mode === "office" ? "W kancelarii" : "Telefonicznie"}</span>
                  <span className="text-[15px] text-text-3">
                    {t.mode === "office" ? `${c.street}, Łowicz · do ${t.durationMin} min` : `Adwokat zadzwoni o ustalonej godzinie · do ${t.durationMin} min`}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-5 text-[15px] text-text-3">Konsultacje są płatne, koszt ustalany indywidualnie, w zależności od sprawy.</p>
          </fieldset>
          <div className="mt-10 flex max-w-95 flex-col gap-1.5">
            <label htmlFor="dziedzina" className="text-base">Dziedzina prawa (opcjonalnie)</label>
            <select
              id="dziedzina"
              value={area}
              onChange={(e) => go({ dziedzina: e.target.value || null })}
              className="h-12 rounded-sm border border-border bg-white px-3 text-base"
            >
              <option value="">Wybierz</option>
              {areas.map((a) => (
                <option key={a.slug} value={a.slug}>{a.title}</option>
              ))}
              <option value="inna">Inna / nie wiem</option>
            </select>
          </div>
          <div className="mt-12">
            <Button type="button" disabled={!type} onClick={() => go({ krok: "2" })}>Dalej</Button>
          </div>
        </div>
      )}

      {current === 2 && type && (
        <div>
          {state.taken && <p role="alert" className="mb-6 text-error">{state.error}</p>}
          {type.slots.length === 0 ? (
            <p className="text-lg">
              Brak wolnych terminów w najbliższych tygodniach. Zadzwoń: <a href={`tel:+48${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>.
            </p>
          ) : (
            <div className="flex flex-wrap gap-14">
              <div className="max-w-120 flex-[1_1_420px]">
                <Calendar available={slotDays} selected={day} onSelect={setDay} />
              </div>
              <div className="flex-[1_1_300px]">
                {day ? (
                  <fieldset>
                    <legend className="mt-1 mb-4 text-[17px]">Wolne godziny: {dayTitle(day)}</legend>
                    <div className="grid max-w-100 grid-cols-3 gap-2.5">
                      {daySlots.map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={s === termin}
                          onClick={() => go({ termin: s })}
                          className={`h-12 cursor-pointer rounded-sm border border-green text-base tabular-nums ${s === termin ? "bg-green text-white" : "bg-white text-green"}`}
                        >
                          {formatTime(new Date(s))}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <p className="mt-1 text-[17px] text-text-2">Wybierz dzień w kalendarzu.</p>
                )}
              </div>
            </div>
          )}
          <div className="mt-12 flex gap-4">
            <Button type="button" variant="secondary" onClick={() => go({ krok: "1" })}>Wstecz</Button>
            <Button type="button" disabled={!termin || !type.slots.includes(termin)} onClick={() => go({ krok: "3" })}>Dalej</Button>
          </div>
        </div>
      )}

      {current === 3 && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (validateDetails()) go({ krok: "4" });
          }}
        >
          {Object.keys(localErrors).length > 0 && (
            <div role="alert" className="mb-8 text-error">
              <p className="mb-1">Popraw zaznaczone pola:</p>
              <ul className="list-disc pl-6">
                {Object.entries(localErrors).map(([k, v]) => (
                  <li key={k}><a href={`#f-${k}`} className="text-error underline">{v}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid max-w-190 gap-6 sm:grid-cols-2">
            <Field id="f-name" label="Imię i nazwisko *" autoComplete="name" required value={details.name} error={errors.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
            <Field id="f-phone" label="Telefon *" type="tel" autoComplete="tel" required value={details.phone} error={errors.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
            <div className="sm:col-span-2">
              <Field id="f-email" label="E-mail *" type="email" autoComplete="email" required hint="Na ten adres wyślemy potwierdzenie terminu." value={details.email} error={errors.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Field id="f-opposing" label="Nazwisko lub nazwa strony przeciwnej (jeśli dotyczy)" hint="Tylko do sprawdzenia konfliktu interesów." value={details.opposing} onChange={(e) => setDetails({ ...details, opposing: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="f-note" className="text-base">Krótka informacja (opcjonalnie)</label>
              <p id="f-note-hint" className="text-sm text-text-3">
                Prosimy nie podawać tu szczegółów sprawy ani danych szczególnych kategorii (np. o zdrowiu). Omówimy je na konsultacji.
              </p>
              <textarea id="f-note" aria-describedby="f-note-hint" maxLength={500} rows={4} value={details.note} onChange={(e) => setDetails({ ...details, note: e.target.value })} className="rounded-sm border border-border bg-white p-3 text-base focus:border-green" />
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-start gap-3 text-[15px] leading-normal">
                <input
                  id="f-privacy"
                  type="checkbox"
                  checked={details.privacy}
                  aria-invalid={errors.privacy ? true : undefined}
                  onChange={(e) => setDetails({ ...details, privacy: e.target.checked })}
                  className="m-0 h-5.5 w-5.5 shrink-0 accent-green"
                />
                <span>
                  Zapoznałem/-am się z <Link href="/polityka-prywatnosci" target="_blank" className="underline">Polityką prywatności</Link>. *
                </span>
              </label>
              {errors.privacy && <p className="mt-1.5 text-sm text-error">{errors.privacy}</p>}
              <p className="mt-4 text-sm leading-relaxed text-text-3">
                Administratorem danych jest {site.name}. Dane służą wyłącznie do umówienia konsultacji i sprawdzenia konfliktu interesów.
              </p>
            </div>
          </div>
          <div className="mt-10 flex gap-4">
            <Button type="button" variant="secondary" onClick={() => go({ krok: "2" })}>Wstecz</Button>
            <Button type="submit">Dalej</Button>
          </div>
        </form>
      )}

      {current === 4 && type && termin && (
        <form action={action}>
          <dl className="max-w-160 text-[17px]">
            {[
              { k: "Rodzaj", v: type.name, edit: "1" },
              { k: "Termin", v: formatSlot(new Date(termin)), edit: "2" },
              { k: "Miejsce", v: type.mode === "office" ? `${c.street}, ${c.city}` : `Telefonicznie, ${details.phone}`, edit: type.mode === "office" ? "1" : "3" },
              { k: "Dane", v: `${details.name} · ${details.email}`, edit: "3" },
            ].map((r) => (
              <div key={r.k} className="grid grid-cols-[110px_minmax(0,1fr)_auto] gap-4 border-t border-rule py-4.5 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                <dt className="text-[15px] text-text-3">{r.k}</dt>
                <dd className="break-words">{r.v}</dd>
                <button type="button" onClick={() => go({ krok: r.edit })} className="cursor-pointer text-[15px] text-green underline" aria-label={`Edytuj: ${r.k}`}>
                  Edytuj
                </button>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-160 bg-tint-1 px-5 py-4 text-[15px] leading-relaxed">
            Termin zostanie zarezerwowany po potwierdzeniu przez adwokata. Otrzymasz e-mail, zwykle w ciągu jednego dnia roboczego.
          </p>
          {state.error && !state.taken && <p role="alert" className="mt-6 text-error">{state.error}</p>}
          {state.taken && (
            <p role="alert" className="mt-6 text-error">
              {state.error}{" "}
              <button type="button" className="cursor-pointer underline" onClick={() => { go({ krok: "2", termin: null }); router.refresh(); }}>Wybierz inny termin</button>
            </p>
          )}
          <input type="hidden" name="rodzaj" value={type.slug} />
          <input type="hidden" name="termin" value={termin} />
          <input type="hidden" name="dziedzina" value={area} />
          <input type="hidden" name="name" value={details.name} />
          <input type="hidden" name="phone" value={details.phone} />
          <input type="hidden" name="email" value={details.email} />
          <input type="hidden" name="opposing" value={details.opposing} />
          <input type="hidden" name="note" value={details.note} />
          <input type="hidden" name="privacy" value={details.privacy ? "on" : ""} />
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>Strona www <input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          {siteKey && <Turnstile siteKey={siteKey} attempt={state} />}
          <div className="mt-10 flex flex-wrap gap-4">
            <Button type="button" variant="secondary" onClick={() => go({ krok: "3" })}>Wstecz</Button>
            <Button type="submit" disabled={pending}>{pending ? "Wysyłanie…" : "Wyślij prośbę o termin"}</Button>
          </div>
        </form>
      )}
    </div>
  );
}
