import { test, expect, makeUser } from "./fixtures.js";

// page.route intercepts the browser's requests, so these tests can break the
// API on purpose without stopping the real one.
test.describe("when the API can't be reached", () => {
  test("logging in offline says the server can't be reached", async ({ page }) => {
    const user = makeUser();
    await page.route("**/api/login", (route) => route.abort("internetdisconnected"));

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByText("Can't reach the server.")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("signing up while the API is down says the server is unavailable", async ({ page }) => {
    const user = makeUser();
    // What nginx sends when the api container is stopped.
    await page.route("**/api/create-account", (route) =>
      route.fulfill({ status: 502, contentType: "text/html", body: "<h1>502 Bad Gateway</h1>" }),
    );

    await page.goto("/signup");
    await page.getByLabel("Name").fill(user.fullName);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Create Account" }).click();

    await expect(page.getByText("The server isn't available right now.")).toBeVisible();
  });
});
