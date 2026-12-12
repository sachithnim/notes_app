import { test, expect, makeUser } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

// Collects every Content-Security-Policy violation the browser reports.
function watchCsp(page) {
  const violations = [];
  page.on("console", (message) => {
    if (/Content Security Policy|Refused to (load|execute|apply|connect)/i.test(message.text())) {
      violations.push(message.text());
    }
  });
  page.on("pageerror", (error) => violations.push(`page error: ${error.message}`));
  return violations;
}

test.describe("security headers", () => {
  test("the main flows work without breaking the Content-Security-Policy", async ({ page }) => {
    const violations = watchCsp(page);
    const user = makeUser();

    // Sign up with the form, add a note, open it, then the profile page.
    await page.goto("/signup");
    await page.getByLabel("Name").fill(user.fullName);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Create Account" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await addNote(page, { title: "CSP check" });
    await noteCard(page, "CSP check").click();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);

    expect(violations).toEqual([]);
  });

  test("the dark theme is applied before the page is drawn", async ({ page }) => {
    // theme-init.js must still load and run under script-src 'self'.
    await page.addInitScript(() => localStorage.setItem("notes.theme", "dark"));
    await page.goto("/login");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("pages are sent with the security headers", async ({ page }) => {
    const response = await page.goto("/login");
    const headers = response.headers();

    expect(headers["content-security-policy"]).toContain("script-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("the API refuses a request that changes data from another website", async ({ request }) => {
    const res = await request.post("/api/login", {
      headers: { Origin: "https://evil.example" },
      data: { email: "someone@example.test", password: "whatever" },
    });
    expect(res.status()).toBe(403);
  });
});
