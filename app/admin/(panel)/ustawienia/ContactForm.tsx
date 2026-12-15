"use client";

import { useActionState } from "react";
import type { Contact } from "@/lib/contact";
import { saveContact } from "../actions";
import { input, okBtn } from "../ui";

const FIELDS: [keyof Contact, string, string][] = [
  ["street", "Ulica i numer", "text"],
  ["city", "Kod pocztowy i miasto", "text"],
  ["phone", "Telefon", "tel"],
  ["email", "E-mail", "email"],
  ["hours", "Godziny pracy", "text"],
];

export function ContactForm({ contact }: { contact: Contact }) {
  const [message, action, pending] = useActionState(saveContact, undefined);
  return (
    <form action={action} className="grid gap-4 px-6 py-5">
      {FIELDS.map(([name, label, type]) => (
        <label key={name} className="grid gap-1 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center sm:gap-4">
          <span className="text-text-3">{label}</span>
          <input name={name} type={type} required defaultValue={contact[name]} className={`${input} max-w-110`} />
        </label>
      ))}
      <div className="flex items-center gap-4 sm:pl-[216px]">
        <button className={okBtn} disabled={pending}>Zapisz</button>
        {message && <p role="status" className="text-sm">{message}</p>}
      </div>
    </form>
  );
}
