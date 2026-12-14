import { expect, test } from "@playwright/test";

test("start page renders in Polish", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Adwokat Kamil Skórski");
});
