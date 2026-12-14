import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type Email = { to: string; subject: string; text: string; attachments?: { filename: string; content: string }[] };

/**
 * Sends through Resend when RESEND_API_KEY is set. Until the kancelaria has a domain e-mail,
 * messages are written to EMAIL_OUTBOX_DIR (tests) or logged.
 */
export async function sendEmail(email: Email): Promise<void> {
  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: email.to,
        subject: email.subject,
        text: email.text,
        attachments: email.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content).toString("base64") })),
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
    return;
  }
  const dir = process.env.EMAIL_OUTBOX_DIR;
  if (dir) {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${Date.now()}-${crypto.randomUUID()}.json`), JSON.stringify(email, null, 2));
    return;
  }
  console.info(`[e-mail not sent: no RESEND_API_KEY] to=${email.to} subject=${email.subject}`);
}
