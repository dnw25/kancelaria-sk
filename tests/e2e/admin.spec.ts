import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { totp } from "../../lib/totp";

const OUTBOX = "test-results/outbox";
const outbox = () =>
  readdirSync(OUTBOX).map((f) => JSON.parse(readFileSync(`${OUTBOX}/${f}`, "utf8")) as { to: string; subject: string; text: string; attachments?: { filename: string; content: string }[] });

async function login(page: Page) {
  await page.goto("/admin/logowanie");
  await page.getByLabel("E-mail").fill("adwokat@example.com");
  await page.getByLabel("Hasło").fill("test-haslo-123");
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByLabel("Kod z aplikacji (6 cyfr)").fill(totp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"));
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pulpit" })).toBeVisible();
}

/** Books the first free office slot as a client and returns the client's e-mail. */
async function bookAsClient(page: Page, email: string) {
  await page.goto("/umow-konsultacje");
  await page.getByText("W kancelarii", { exact: true }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("grid").locator('button[tabindex="0"]').click();
  await page.getByRole("group").getByRole("button").first().click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twoje dane");
  await page.getByLabel("Imię i nazwisko *").fill("Tomasz Zieliński");
  await page.getByLabel("Telefon *").fill("601 222 333");
  await page.getByLabel("E-mail *").fill(email);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Wyślij prośbę o termin" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dziękujemy. Prośba została wysłana.");
}

test("the panel requires a login", async ({ page }) => {
  await page.goto("/admin/pulpit");
  await expect(page).toHaveURL(/\/admin\/logowanie/);
});

test("a wrong TOTP code is rejected", async ({ page }) => {
  await page.goto("/admin/logowanie");
  await page.getByLabel("E-mail").fill("adwokat@example.com");
  await page.getByLabel("Hasło").fill("test-haslo-123");
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByLabel("Kod z aplikacji (6 cyfr)").fill("000000");
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Nieprawidłowy kod" })).toBeVisible();
});

test("the adwokat confirms a pending booking and the client gets an e-mail with .ics", async ({ page, browser }) => {
  const client = await (await browser.newContext()).newPage();
  await bookAsClient(client, "tomasz@example.com");

  await login(page);
  await page.getByRole("button", { name: "Potwierdź: Tomasz Zieliński" }).click();
  await expect(page.getByRole("button", { name: "Potwierdź: Tomasz Zieliński" })).toHaveCount(0);

  const mail = outbox().find((m) => m.to === "tomasz@example.com" && m.subject.startsWith("Potwierdzenie"));
  expect(mail).toBeDefined();
  expect(mail!.attachments?.[0].filename).toBe("konsultacja.ics");
  expect(mail!.attachments?.[0].content).toContain("BEGIN:VEVENT");
});

test("blocking a day removes it from the public calendar", async ({ page, browser }) => {
  const client = await (await browser.newContext()).newPage();
  await client.goto("/umow-konsultacje?krok=2&rodzaj=telefon");
  const firstFree = await client.getByRole("grid").locator('button[tabindex="0"]').getAttribute("data-date");

  await login(page);
  await page.goto("/admin/dostepnosc");
  await page.getByLabel("Zablokuj cały dzień").check();
  await page.getByLabel("Od dnia").fill(firstFree!);
  const save = page.getByRole("button", { name: "Zapisz wyjątek" });
  await save.click();
  // The day may already hold bookings from other tests: acknowledge the warning if shown.
  const saved = page.getByText("Zapisano.", { exact: true });
  const ack = page.getByLabel("Rozumiem");
  await expect(saved.or(ack)).toBeVisible();
  if (await ack.isVisible()) {
    await ack.check();
    await save.click();
  }
  await expect(saved).toBeVisible();

  await client.reload();
  await expect(client.locator(`[data-date="${firstFree}"]`)).toHaveAttribute("aria-disabled", "true");
});
