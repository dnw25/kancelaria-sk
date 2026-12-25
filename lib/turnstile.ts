/** Cloudflare Turnstile ("I am not a robot") on the booking form. Off until both keys are set. */
export const turnstileSiteKey = () => (process.env.TURNSTILE_SECRET_KEY && process.env.TURNSTILE_SITE_KEY) || null;

export async function passedTurnstile(token: string, ip: string): Promise<boolean> {
  if (!turnstileSiteKey()) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const json = await res.json();
    if (!json.success) console.error("Turnstile refused:", json["error-codes"]);
    return json.success === true;
  } catch (e) {
    console.error("Turnstile not reachable:", e);
    return false;
  }
}
