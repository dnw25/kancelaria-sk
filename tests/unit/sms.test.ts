import { afterEach, expect, it, vi } from "vitest";
import { sendSms } from "@/lib/sms";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("sends through SMSAPI with the token, plain letters and JSON replies", async () => {
  vi.stubEnv("SMSAPI_TOKEN", "t0k3n");
  const fetch = vi.fn(async () => new Response(JSON.stringify({ count: 1, list: [{ status: "QUEUE" }] })));
  vi.stubGlobal("fetch", fetch);
  await sendSms("+48 601 697 802", "Nowa prosba");
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("https://api.smsapi.pl/sms.do");
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer t0k3n");
  const body = init.body as URLSearchParams;
  expect(Object.fromEntries(body)).toEqual({ to: "48601697802", message: "Nowa prosba", normalize: "1", format: "json" });
});

it("adds the Polish country code to a bare 9-digit number", async () => {
  vi.stubEnv("SMSAPI_TOKEN", "t0k3n");
  const fetch = vi.fn(async () => new Response(JSON.stringify({ count: 1 })));
  vi.stubGlobal("fetch", fetch);
  await sendSms("600 100 200", "x");
  expect(((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as URLSearchParams).get("to")).toBe("48600100200");
});

it("throws when SMSAPI reports an error", async () => {
  vi.stubEnv("SMSAPI_TOKEN", "t0k3n");
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: 13, message: "No correct phone numbers" })));
  await expect(sendSms("123", "x")).rejects.toThrow(/13/);
});
