import { headers } from "next/headers";

/** The visitor's address. Railway sets X-Real-IP itself; X-Forwarded-For is only for other hosts and local runs. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
