import { memoryStore } from "./memory";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

let store: Store | undefined;

/** False on a deployment where no database is configured yet: public pages then show no posts instead of failing. */
export const hasDb = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) || process.env.USE_MEMORY_DB === "1";

/** Supabase when configured; the in-memory store only when explicitly allowed (dev, e2e). */
export function db(): Store {
  if (store) return store;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) store = supabaseStore();
  else if (process.env.USE_MEMORY_DB === "1") store = memoryStore();
  else throw new Error("No database: set the Supabase variables, or USE_MEMORY_DB=1 for local testing.");
  return store;
}
