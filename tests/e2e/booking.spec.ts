import { readdirSync, readFileSync, rmSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const OUTBOX = "test-results/outbox";
const outbox = () => {
  try {
    return readdirSync(OUTBOX).map((f) => JSON.parse(readFileSync(`${OUTBOX}/${f}`, "utf8")) as { to: string; subject?: string; text?: string; message?: string });
  } catch {
    return [];
  }
};

/** Steps 1–2 with the keyboard only; returns the label of the chosen time. */
async function pickFirstSlot(page: Page, typeLabel: "W kancelarii" | "Telefonicznie") {
  await page.goto("/umow-konsultacje");
  await page.getByText(typeLabel, { exact: true }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Termin");

  // Keyboard: the grid has one tab stop on the first free day; arrows move, Enter selects.
  const grid = page.getByRole("grid");
  await grid.locator('button[tabindex="0"]').focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(grid.locator('button[tabindex="0"]')).toBeFocused();
  await page.keyboard.press("Enter");
  const firstTime = page.getByRole("group").getByRole("button").first();
  await firstTime.focus();
  await page.keyboard.press("Enter");
  await expect(firstTime).toHaveAttribute("aria-pressed", "true");
  const time = await firstTime.textContent();
  await page.getByRole("button", { name: "Dalej" }).click();
  return time;
}

async function fillDetails(page: Page, name: string, email: string) {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twoje dane");
  await page.getByLabel("Imię i nazwisko *").fill(name);
  await page.getByLabel("Telefon *").fill("600 100 200");
  await page.getByLabel("E-mail *").fill(email);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Podsumowanie");
}

test.beforeAll(() => rmSync(OUTBOX, { recursive: true, force: true }));

test("a client books a slot end to end", async ({ page }) => {
  const time = await pickFirstSlot(page, "W kancelarii");
  await fillDetails(page, "Anna Kowalska", "anna@example.com");
  await expect(page.getByText(time!, { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Wyślij prośbę o termin" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dziękujemy. Prośba została wysłana.");

  const mails = outbox();
  const toClient = mails.find((m) => m.to === "anna@example.com");
  const toAdwokat = mails.find((m) => m.subject?.startsWith("Nowa prośba"));
  const sms = mails.find((m) => m.message);
  expect(toClient?.subject).toContain("Prośba o konsultację");
  expect(toAdwokat).toBeDefined();
  expect(sms?.to).toBe("601697802");
  expect(sms?.message).toMatch(/^Nowa prosba o konsultacje: \d\d\.\d\d\.\d{4} \d{1,2}:\d\d, w kancelarii\. Anna Kowalska\. Szczegoly: .*\/admin\/rezerwacje\?id=[\w-]+$/);
  // Professional secrecy: nothing beyond date, type and place.
  expect(toClient!.text).not.toContain("600 100 200");

  const link = toClient!.text!.match(/\/wizyta\/[\w-]+/)![0];
  await page.goto(link);
  await expect(page.getByText("Oczekuje na potwierdzenie przez adwokata.")).toBeVisible();
  await page.getByRole("button", { name: "Odwołaj wizytę" }).click();
  await expect(page.getByText("Odwołana.")).toBeVisible();
});

test("a second client cannot take the same slot", async ({ browser }) => {
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();
  await pickFirstSlot(a, "Telefonicznie");
  await pickFirstSlot(b, "Telefonicznie");
  await fillDetails(a, "Jan Nowak", "jan@example.com");
  await fillDetails(b, "Ewa Wiśniewska", "ewa@example.com");

  await a.getByRole("button", { name: "Wyślij prośbę o termin" }).click();
  await expect(a.getByRole("heading", { level: 1 })).toHaveText("Dziękujemy. Prośba została wysłana.");

  await b.getByRole("button", { name: "Wyślij prośbę o termin" }).click();
  await expect(b.getByRole("main").getByRole("alert")).toContainText("Ten termin został właśnie zajęty");
});

test("missing details are listed before moving on", async ({ page }) => {
  await pickFirstSlot(page, "W kancelarii");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twoje dane");
  await page.getByRole("button", { name: "Dalej" }).click();
  const summary = page.getByRole("main").getByRole("alert");
  await expect(summary).toContainText("Podaj imię i nazwisko.");
  await expect(summary).toContainText("Potwierdź, że znasz Politykę prywatności.");
  await expect(page.getByLabel("E-mail *")).toHaveAttribute("aria-invalid", "true");
});
