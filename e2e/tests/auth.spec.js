import { test, expect, makeUser, signUpViaApi } from "./fixtures.js";

test.describe("accounts", () => {
  test("sign up with the form and land on an empty dashboard", async ({ page }) => {
    const user = makeUser();

    await page.goto("/signup");
    await page.getByLabel("Name").fill(user.fullName);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Create Account" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("link", { name: "Profile" })).toHaveText("ET");
    await expect(page.getByText("Start creating your first note!")).toBeVisible();
  });

  test("log in, and the token is never readable by the page", async ({ page }) => {
    const user = makeUser();
    await signUpViaApi(page, user);
    await page.request.post("/api/logout");
    await page.evaluate(() => localStorage.clear());

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    // httpOnly: the cookie exists, but document.cookie can't see it.
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === "token")?.httpOnly).toBe(true);
    expect(await page.evaluate(() => document.cookie)).not.toContain("token=");
  });

  test("a wrong password shows an error and stays on the login page", async ({ page }) => {
    const user = makeUser();
    await signUpViaApi(page, user);
    await page.evaluate(() => localStorage.clear());

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill("not-the-password");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("log out, and the dashboard is closed again", async ({ loggedInPage: page }) => {
    await page.getByRole("button", { name: "Logout" }).click();

    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("visitors who aren't logged in are sent to the login page", async ({ page }) => {
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login$/);
  });
});
