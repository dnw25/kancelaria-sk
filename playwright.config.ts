import { defineConfig } from "@playwright/test";

export default defineConfig({
  workers: 1, // the booking tests share the server's in-memory store
  testDir: "tests/e2e",
  use: {
    baseURL: "http://localhost:3000",
    // Optional: point at a preinstalled Chromium instead of the Playwright download.
    launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    // No Supabase or e-mail provider in tests: in-memory store, e-mails written to a folder.
    // Test-only admin account for the local login (not used with Supabase).
    env: {
      USE_MEMORY_DB: "1",
      EMAIL_OUTBOX_DIR: "test-results/outbox",
      ADMIN_EMAIL: "adwokat@example.com",
      ADWOKAT_PHONE: "601697802",
      ADMIN_PASSWORD: "test-haslo-123",
      ADMIN_TOTP_SECRET: "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ",
      ADMIN_SESSION_SECRET: "test-session-secret",
    },
  },
});
