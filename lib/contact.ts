import { cacheTag } from "next/cache";
import { db, hasDb } from "@/lib/db";
import type { Contact } from "@/lib/db/types";
import { site } from "@/lib/site";

export type { Contact };

export const defaultContact: Contact = { street: site.street, city: site.city, phone: site.phone, email: site.email, hours: site.hours };

/** The adwokat's saved details over the defaults; a field left empty keeps its default. */
export const withDefaults = (saved: Partial<Contact>): Contact => ({ ...defaultContact, ...saved });

/** Contact details for pages and messages. Cached; the settings form refreshes the "contact" tag on save. */
export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag("contact");
  if (!hasDb()) return defaultContact;
  try {
    return withDefaults(await db().contact());
  } catch (e) {
    console.error("Contact details not loaded, using defaults:", e);
    return defaultContact;
  }
}

export const mapsUrl = (c: Contact) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.street}, ${c.city}`)}`;
