import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("start page renders in Polish", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kancelaria Adwokacka");
});

const pages = ["/", "/zakres-spraw", "/zakres-spraw/prawo-karne", "/o-kancelarii", "/honorarium", "/kontakt", "/informacje-prawne", "/polityka-prywatnosci", "/aktualnosci", "/opinie"];

for (const path of pages) {
  test(`${path} has one h1 and no axe violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

// With Cache Components the shell streams first, so the status stays 200; Next adds noindex.
test("unknown practice area shows the not-found page", async ({ page }) => {
  await page.goto("/zakres-spraw/nie-ma");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nie znaleziono strony");
  // Inside Suspense Next adds the noindex tag twice (head and stream); what matters is that it is there.
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
});

test("menu opens, closes on Esc and returns focus", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  await expect(page.getByRole("link", { name: "Honorarium" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button).toBeFocused();
});
