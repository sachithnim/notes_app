import { test, expect } from "./fixtures.js";

test.describe("theme", () => {
  test("cycles System → Light → Dark and remembers it", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/login");
    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: /^Theme:/ });

    await expect(toggle).toHaveAccessibleName(/Theme: System/);
    await toggle.click(); // Light
    await toggle.click(); // Dark
    await expect(html).toHaveClass(/dark/);

    await page.reload();
    // Set before the first paint by the script in index.html, so no flash.
    await expect(html).toHaveClass(/dark/);
  });

  test("System follows the operating system's setting", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/login");

    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
