import { test, expect } from "./fixtures.js";

test.describe("API docs", () => {
  test("open at /api/docs through the web app, with every route listed", async ({ page }) => {
    const problems = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    // Without the trailing slash: the API's relative redirect must keep /api.
    await page.goto("/api/docs");
    await expect(page).toHaveURL(/\/api\/docs\/$/);

    await expect(page.getByRole("heading", { name: /Notes API/ })).toBeVisible();
    for (const tag of ["Account", "Profile", "Notes", "System"]) {
      // Swagger UI gives each tag's heading the id operations-tag-<tag>.
      await expect(page.locator(`#operations-tag-${tag}`)).toBeVisible();
    }
    await expect(page.getByText("/search-notes", { exact: true })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("Try it out sends real requests, with the login cookie", async ({ page, user }) => {
    // Sign up through the API first; page.request shares the browser's cookies.
    const res = await page.request.post("/api/create-account", { data: user });
    expect(res.status()).toBe(201);

    await page.goto("/api/docs/");
    const operation = page.locator("#operations-Account-getUser");
    // The summary bar opens the operation (there's also a copy-path button).
    await operation.locator(".opblock-summary-control").click();
    await operation.getByRole("button", { name: "Execute" }).click();

    const response = operation.locator(".live-responses-table .response").first();
    await expect(response.locator(".response-col_status")).toHaveText("200");
    await expect(response).toContainText(user.email);
  });
});
