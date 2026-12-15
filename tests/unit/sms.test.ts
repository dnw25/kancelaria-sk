import { afterEach, expect, it, vi } from "vitest";
import { plainText, sendSms, smsNumber } from "@/lib/sms";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const sent = (fetch: ReturnType<typeof vi.fn>) => fetch.mock.calls[0] as unknown as [string, RequestInit];

it("sends through SerwerSMS.pl with the API login, plain letters and +48 numbers", async () => {
  vi.stubEnv("SERWERSMS_USERNAME", "webapi_user");
  vi.stubEnv("SERWERSMS_PASSWORD", "secret");
  const fetch = vi.fn(async () => new Response(JSON.stringify({ success: true, queued: 1, unsent: 0, items: [{ status: "queued" }] })));
  vi.stubGlobal("fetch", fetch);
  await sendSms("600 100 200", "Łukasz Żółć");
  const [url, init] = sent(fetch);
  expect(url).toBe("https://api2.serwersms.pl/messages/send_sms");
  expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
    username: "webapi_user", password: "secret", phone: "+48600100200", text: "Lukasz Zolc", details: "true",
  });
});

it("adds the sender name when one is set", async () => {
  vi.stubEnv("SERWERSMS_USERNAME", "u");
  vi.stubEnv("SERWERSMS_SENDER", "Kancelaria");
  const fetch = vi.fn(async () => new Response(JSON.stringify({ success: true })));
  vi.stubGlobal("fetch", fetch);
  await sendSms("+48 600 100 200", "x");
  expect((sent(fetch)[1].body as URLSearchParams).get("sender")).toBe("Kancelaria");
});

it("throws on an API error or an unsent number", async () => {
  vi.stubEnv("SERWERSMS_USERNAME", "u");
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { code: 3104, message: "No specified phone numbers" } })));
  await expect(sendSms("1", "x")).rejects.toThrow(/3104/);
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ success: true, items: [{ status: "unsent", error_code: 3103, error_message: "Incorrect number" }] })));
  await expect(sendSms("1", "x")).rejects.toThrow(/3103/);
});

it("formats numbers and text", () => {
  expect(smsNumber("48600100200")).toBe("+48600100200");
  expect(plainText("Prośba ąćęłńóśźż ĄĆĘŁŃÓŚŹŻ")).toBe("Prosba acelnoszz ACELNOSZZ");
});
