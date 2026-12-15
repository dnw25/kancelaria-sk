import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/** Plain letters only: a standard SMS part holds 160 such characters, but only 70 with Polish ones. */
export const plainText = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L");

/** "+48…" for SerwerSMS.pl; a bare 9-digit number is taken as Polish. */
export const smsNumber = (to: string) => {
  const digits = to.replace(/\D/g, "");
  return `+${digits.length === 9 ? `48${digits}` : digits}`;
};

/**
 * Sends a text through SerwerSMS.pl (HTTPS API v2) when SERWERSMS_USERNAME is set: with SERWERSMS_SENDER as an
 * approved sender name (SMS FULL), otherwise as ECO+. Without credentials it goes to EMAIL_OUTBOX_DIR (tests) or the log.
 */
export async function sendSms(to: string, message: string): Promise<void> {
  const username = process.env.SERWERSMS_USERNAME;
  if (username) {
    const body = new URLSearchParams({ username, password: process.env.SERWERSMS_PASSWORD ?? "", phone: smsNumber(to), text: plainText(message), details: "true" });
    if (process.env.SERWERSMS_SENDER) body.set("sender", process.env.SERWERSMS_SENDER);
    const res = await fetch("https://api2.serwersms.pl/messages/send_sms", { method: "POST", body });
    const json = await res.json().catch(() => ({}));
    const unsent = json.items?.find((i: { status?: string }) => i.status === "unsent");
    if (!res.ok || !json.success || unsent) {
      const err = json.error ?? unsent ?? {};
      throw new Error(`SerwerSMS ${res.status}: ${err.code ?? err.error_code ?? ""} ${err.message ?? err.error_message ?? ""}`);
    }
    console.info(`[SMS sent] to=${smsNumber(to)}`);
    return;
  }
  const dir = process.env.EMAIL_OUTBOX_DIR;
  if (dir) {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${Date.now()}-${crypto.randomUUID()}.sms.json`), JSON.stringify({ to, message }, null, 2));
    return;
  }
  console.info(`[SMS not sent: no SERWERSMS_USERNAME] to=${to}`);
}
