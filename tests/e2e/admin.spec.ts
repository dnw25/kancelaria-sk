import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test, type Page } from "@playwright/test";
import { totp } from "../../lib/totp";

const OUTBOX = "test-results/outbox";
const outbox = () =>
  readdirSync(OUTBOX).map((f) => JSON.parse(readFileSync(`${OUTBOX}/${f}`, "utf8")) as { to: string; subject: string; text: string; message?: string; attachments?: { filename: string; content: string }[] });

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
  // Redirected before rendering: no glimpse of the panel.
  const res = await page.request.get("/admin/rezerwacje", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(await res.text()).not.toContain("Wyloguj");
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

test("five failed logins lock the account", async ({ page }) => {
  await page.goto("/admin/logowanie");
  for (let i = 0; i < 6; i++) {
    await page.getByLabel("E-mail").fill("ktos@example.com");
    await page.getByLabel("Hasło").fill(`zle-haslo-${i}`);
    const answered = page.waitForResponse((r) => r.request().method() === "POST");
    await page.getByRole("button", { name: "Dalej" }).click();
    await answered;
    await expect(page.getByRole("alert").filter({ hasText: i < 5 ? "Nieprawidłowe dane" : "zablokowane na 30 minut" })).toBeVisible();
  }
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
  const sms = outbox().find((m) => m.to === "601 222 333" && m.message?.startsWith("Potwierdzamy konsultacje"));
  expect(sms?.message).toContain("ul. Zduńska 31 A");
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

async function newPost(page: Page, title: string, intent: "Opublikuj" | "Zapisz szkic" | "Zaplanuj", opts: { note?: boolean; scheduleAt?: string } = {}) {
  await page.goto("/admin/wpisy/nowy");
  await page.getByLabel("Tytuł", { exact: true }).fill(title);
  if (opts.note) {
    await page.getByLabel("Notatka prawna").check();
    await page.getByLabel("Dziedzina prawa").selectOption("prawo-rodzinne");
  }
  await page.getByLabel("Krótki opis").fill(`Zajawka: ${title}`);
  const body = page.getByRole("textbox", { name: "Treść wpisu" });
  await body.click();
  await page.keyboard.type("Pierwszy akapit wpisu.");
  if (opts.scheduleAt) await page.getByLabel("Data i godzina publikacji").fill(opts.scheduleAt);
  await page.getByRole("button", { name: intent }).click();
  // Drafts stay in the editor; published and scheduled posts return to the list.
  await expect(page.getByRole("heading", { level: 1, name: intent === "Zapisz szkic" ? "Edycja wpisu" : "Wpisy" })).toBeVisible();
}

test("published, draft and scheduled posts show or hide correctly", async ({ page }) => {
  await login(page);
  await newPost(page, "Jak przygotować się do sprawy rozwodowej", "Opublikuj", { note: true });
  await newPost(page, "Szkic niewidoczny", "Zapisz szkic");
  await newPost(page, "Zaplanowany na później", "Zaplanuj", { scheduleAt: "2030-01-01T10:00" });

  await page.goto("/aktualnosci");
  await expect(page.getByText("Co nowego w naszej kancelarii?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Jak przygotować się do sprawy rozwodowej" })).toBeVisible();
  await expect(page.getByText("Szkic niewidoczny")).toHaveCount(0);
  await expect(page.getByText("Zaplanowany na później")).toHaveCount(0);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Jak przygotować się do sprawy rozwodowej" })).toBeVisible();
  await page.goto("/zakres-spraw/prawo-rodzinne");
  await expect(page.getByRole("heading", { name: "Jak przygotować się do sprawy rozwodowej" })).toBeVisible();

  await page.goto("/aktualnosci/jak-przygotowac-sie-do-sprawy-rozwodowej");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jak przygotować się do sprawy rozwodowej");
  await expect(page.getByText("Pierwszy akapit wpisu.")).toBeVisible();
  await expect(page.getByText("nie stanowi porady prawnej")).toBeVisible();

  await page.goto("/aktualnosci/szkic-niewidoczny");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nie znaleziono strony");
});

test("publishing an existing draft returns to the list", async ({ page }) => {
  await login(page);
  await newPost(page, "Szkic do publikacji", "Zapisz szkic");
  await page.getByRole("button", { name: "Zapisz szkic" }).click();
  await expect(page.getByText("Zapisano szkic.")).toBeVisible();
  await page.getByRole("button", { name: "Opublikuj" }).click();
  await expect(page).toHaveURL(/\/admin\/wpisy$/);
  await expect(page.getByRole("link", { name: "Szkic do publikacji" })).toContainText("Opublikowany");
});

test("contact details edited in the panel show on the site", async ({ page }) => {
  await login(page);
  await page.goto("/admin/ustawienia");
  await page.getByLabel("Godziny pracy").fill("pn–pt 10:00–17:00");
  await page.getByRole("button", { name: "Zapisz" }).click();
  await expect(page.getByRole("status")).toHaveText("Zapisano.");
  await page.goto("/kontakt");
  await expect(page.locator("main")).toContainText("pn–pt 10:00–17:00");
  await expect(page.locator("footer")).toContainText("pn–pt 10:00–17:00");
  // Put the default back so other tests see the usual hours.
  await page.goto("/admin/ustawienia");
  await page.getByLabel("Godziny pracy").fill("pn–pt 9:30–18:00");
  await page.getByRole("button", { name: "Zapisz" }).click();
  await expect(page.getByRole("status")).toHaveText("Zapisano.");
});

test("hours for one future week can be changed in advance", async ({ page }) => {
  await login(page);
  await page.goto("/admin/dostepnosc");
  await page.getByRole("link", { name: "Następny tydzień" }).click();
  await expect(page.getByRole("link", { name: "bieżący tydzień" })).toBeVisible();
  const week = page.locator("form").filter({ has: page.getByRole("button", { name: "Zapisz ten tydzień" }) });
  await week.locator('input[type="time"]').first().fill("10:00");
  await week.getByRole("button", { name: "Zapisz ten tydzień" }).click();
  await expect(week.getByRole("status")).toHaveText("Zapisano tydzień.");
  await page.reload();
  await expect(week.getByText("zmienione")).toHaveCount(1);
  await expect(week.locator('input[type="time"]').first()).toHaveValue("10:00");
});

test("a post photo shows on the news list", async ({ page }) => {
  await login(page);
  await page.goto("/admin/wpisy/nowy");
  await page.getByLabel("Tytuł", { exact: true }).fill("Wpis ze zdjęciem");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Zdjęcie (opcjonalnie)").setInputFiles({ name: "zdjecie.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Opublikuj" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wpisy" })).toBeVisible();
  await page.goto("/aktualnosci");
  const card = page.locator("article").filter({ hasText: "Wpis ze zdjęciem" });
  await expect(card.locator("img")).toHaveAttribute("src", /^data:image\/png/);
  await expect(card.getByText("Aktualność", { exact: true })).toBeVisible();
});

test("a link with its own display text can be added, changed and published", async ({ page }) => {
  await login(page);
  await page.goto("/admin/wpisy/nowy");
  await page.getByLabel("Tytuł", { exact: true }).fill("Wpis z linkiem");
  const body = page.getByRole("textbox", { name: "Treść wpisu" });
  const toolbar = page.getByRole("toolbar", { name: "Formatowanie" });
  const url = page.getByLabel("Adres linku");
  const text = page.getByLabel("Wyświetlany tekst");
  await body.click();
  await page.keyboard.type("Szczegóły: ");

  // Nothing selected: the display text is typed next to the address.
  await toolbar.getByRole("button", { name: "Link", exact: true }).click();
  await url.fill("zły adres");
  await page.getByRole("button", { name: "Wstaw link" }).click();
  await expect(page.getByText("Sprawdź adres linku")).toBeVisible();
  await url.fill("www.gov.pl");
  await text.fill("strona rządowa");
  await text.press("Enter");
  await expect(body.getByRole("link", { name: "strona rządowa" })).toHaveAttribute("href", "https://www.gov.pl");
  await expect(body).toBeFocused();
  await page.keyboard.type(" oraz ustawa");

  // Selected words become the display text.
  for (let i = 0; i < "ustawa".length; i++) await page.keyboard.press("Shift+ArrowLeft");
  await toolbar.getByRole("button", { name: "Link", exact: true }).click();
  await expect(text).toHaveValue("ustawa");
  await url.fill("https://isap.sejm.gov.pl");
  await page.getByRole("button", { name: "Wstaw link" }).click();

  // An existing link opens with both fields filled in.
  await body.getByRole("link", { name: "strona rządowa" }).click();
  await toolbar.getByRole("button", { name: "Zmień link" }).click();
  await expect(url).toHaveValue("https://www.gov.pl");
  await expect(text).toHaveValue("strona rządowa");
  await text.fill("portal gov.pl");
  await page.getByRole("button", { name: "Zapisz link" }).click();

  await page.getByRole("button", { name: "Opublikuj" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wpisy" })).toBeVisible();
  await page.goto("/aktualnosci/wpis-z-linkiem");
  const post = page.locator(".prose-post");
  await expect(post).toHaveText("Szczegóły: portal gov.pl oraz ustawa");
  await expect(post.getByRole("link", { name: "portal gov.pl" })).toHaveAttribute("href", "https://www.gov.pl");
  await expect(post.getByRole("link", { name: "ustawa" })).toHaveAttribute("href", "https://isap.sejm.gov.pl");
});

test("a link can be shown as a card with the page's picture and title", async ({ page }) => {
  // A page with sharing tags, standing in for the linked site.
  const server = createServer((req, res) => {
    if (req.url === "/zus.png") return res.setHeader("Content-Type", "image/png").end(readFileSync("tests/fixtures/link-card.png"));
    if (req.url === "/brak") return res.writeHead(404).end();
    res.setHeader("Content-Type", "text/html; charset=utf-8").end('<meta property="og:title" content="Obowiązek opłacania składek ZUS"><meta property="og:image" content="/zus.png">');
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    await login(page);
    await page.goto("/admin/wpisy/nowy");
    await page.getByLabel("Tytuł", { exact: true }).fill("Wpis z kartą");
    const body = page.getByRole("textbox", { name: "Treść wpisu" });
    const link = page.getByRole("toolbar", { name: "Formatowanie" }).getByRole("button", { name: "Link", exact: true });
    const add = page.getByRole("button", { name: "Wstaw kartę ze zdjęciem" });
    await body.click();
    await page.keyboard.type("Nowe przepisy:");

    await link.click();
    await page.getByLabel("Adres linku").fill(`${site}/brak`);
    await add.click();
    await expect(page.getByText("Nie udało się pobrać podglądu")).toBeVisible();
    await page.getByLabel("Adres linku").fill(`${site}/artykul`);
    await add.click();
    const card = body.locator(".link-card");
    await expect(card).toContainText("Obowiązek opłacania składek ZUS");

    // A click selects the card and stays in the editor; it can be removed and added again.
    await card.click();
    await expect(page).toHaveURL(/\/admin\/wpisy\/nowy/);
    await page.getByRole("button", { name: "Usuń kartę" }).click();
    await expect(card).toHaveCount(0);
    await link.click();
    await page.getByLabel("Adres linku").fill(`${site}/artykul`);
    await add.click();
    await expect(card).toHaveCount(1);
    await expect(body).toBeFocused(); // the editor takes the focus back one frame after the card appears
    await page.keyboard.type("Zapraszamy do kontaktu.");
    await expect(body).toContainText(/ZUS\s*Zapraszamy do kontaktu\./);

    await page.getByRole("button", { name: "Opublikuj" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Wpisy" })).toBeVisible();
    await page.getByRole("link", { name: "Wpis z kartą" }).click();
    await expect(card.locator("img")).toBeVisible();
    await page.goto("/aktualnosci/wpis-z-karta");
    const shown = page.locator(".prose-post .link-card");
    await expect(shown).toHaveAttribute("href", `${site}/artykul`);
    await expect(shown).toContainText("127.0.0.1");
    await expect(shown).toContainText("Obowiązek opłacania składek ZUS");
    await expect(shown.locator("img")).toBeVisible();
    await expect(shown.locator("img")).toHaveAttribute("src", /^data:image\/png/);
    await page.goto("/aktualnosci");
    await expect(page.locator("article").filter({ hasText: "Wpis z kartą" }).locator("img")).toHaveAttribute("src", /^data:image\/png/);
  } finally {
    server.close();
  }
});
