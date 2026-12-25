import { afterEach, expect, it, vi } from "vitest";
import { tooManyOpen } from "@/lib/booking";
import { sessionCookie } from "@/lib/supabase/cookies";
import { passedTurnstile, turnstileSiteKey } from "@/lib/turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("allows three open requests per e-mail or phone", () => {
  const open = [
    { email: "jan@example.com", phone: "600 100 200" },
    { email: "JAN@example.com", phone: "601000000" },
    { email: "inny@example.com", phone: "+48 600-100-200" },
  ];
  expect(tooManyOpen(open.slice(0, 2), "jan@example.com", "600100200")).toBe(false);
  expect(tooManyOpen(open, "jan@example.com", "600100200")).toBe(true);
  expect(tooManyOpen(open, "ewa@example.com", "602000000")).toBe(false);
});

it("is off without keys and refuses missing, rejected or unverifiable tokens with them", async () => {
  expect(turnstileSiteKey()).toBeNull();
  expect(await passedTurnstile("", "1.2.3.4")).toBe(true);
  vi.stubEnv("TURNSTILE_SITE_KEY", "site");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
  const answer = vi.fn(async () => Response.json({ success: true }));
  vi.stubGlobal("fetch", answer);
  expect(await passedTurnstile("", "1.2.3.4")).toBe(false);
  expect(answer).not.toHaveBeenCalled();
  expect(await passedTurnstile("token", "1.2.3.4")).toBe(true);
  answer.mockImplementation(async () => Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }));
  expect(await passedTurnstile("token", "1.2.3.4")).toBe(false);
  answer.mockRejectedValue(new Error("offline"));
  expect(await passedTurnstile("token", "1.2.3.4")).toBe(false);
});

it("login cookies are hidden from scripts, last 7 days at most, and can still be cleared", () => {
  expect(sessionCookie({ path: "/", httpOnly: false, maxAge: 400 * 86_400 })).toMatchObject({ path: "/", httpOnly: true, maxAge: 7 * 86_400 });
  expect(sessionCookie({ maxAge: 0 }).maxAge).toBe(0);
});
