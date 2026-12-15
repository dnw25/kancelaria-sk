import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Sends a text through SMSAPI.pl when SMSAPI_TOKEN is set. Polish letters are replaced (normalize=1),
 * which keeps 160 characters per SMS part instead of 70. Without a token it goes to EMAIL_OUTBOX_DIR (tests) or the log.
 */
export async function sendSms(to: string, message: string): Promise<void> {
  const token = process.env.SMSAPI_TOKEN;
  if (token) {
    const digits = to.replace(/\D/g, "");
    const number = digits.length === 9 ? `48${digits}` : digits; // a bare Polish mobile number gets the country code
    const body = new URLSearchParams({ to: number, message, normalize: "1", format: "json" });
    if (process.env.SMSAPI_FROM) body.set("from", process.env.SMSAPI_FROM);
    const res = await fetch("https://api.smsapi.pl/sms.do", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) throw new Error(`SMSAPI ${res.status}: ${json.error ?? ""} ${json.message ?? ""}`);
    return;
  }
  const dir = process.env.EMAIL_OUTBOX_DIR;
  if (dir) {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${Date.now()}-${crypto.randomUUID()}.sms.json`), JSON.stringify({ to, message }, null, 2));
    return;
  }
  console.info(`[SMS not sent: no SMSAPI_TOKEN] to=${to}`);
}
