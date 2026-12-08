import { defineConfig, devices } from "@playwright/test";

// The app must already be running. By default that is docker compose
// (http://localhost:3000); point E2E_BASE_URL at another copy, e.g. the Vite
// dev server, to test that instead.
const baseURL = process.env.E2E_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  // Every test signs up its own user, so tests can run side by side.
  fullyParallel: true,
  // test.only left in by accident fails the CI run instead of skipping the rest.
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    // Record a trace (DOM snapshots, network, console) when a test fails on
    // its retry; open it with: npx playwright show-trace <file>
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /mobile\.spec\.js/,
    },
    {
      // A small phone: 360 px wide, touch screen (pointer: coarse).
      name: "phone",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
      testMatch: /mobile\.spec\.js/,
    },
  ],
});
