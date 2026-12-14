import { test, expect, signUpViaApi } from "./fixtures.js";
import { addNote } from "./helpers.js";

test.describe("profile", () => {
  test("change the name; the avatar follows", async ({ loggedInPage: page }) => {
    await page.getByRole("link", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await page.getByLabel("FULL NAME").fill("Sam Rivera");
    await page.getByRole("button", { name: "Save name" }).click();

    await expect(page.getByRole("status").filter({ hasText: "Name updated." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Profile" })).toHaveText("SR");
  });

  test("the app name in the header leads back to the notes", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Groceries" });
    await page.getByRole("link", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await page.getByRole("link", { name: "Notes", exact: true }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("article", { name: "Groceries" })).toBeVisible();
  });

  test("changing the password logs out the other device, not this one", async ({
    browser,
    user,
  }) => {
    // Two browser contexts = two devices with separate cookies.
    const laptop = await (await browser.newContext()).newPage();
    const phone = await (await browser.newContext()).newPage();
    await signUpViaApi(laptop, user);
    await phone.request.post("/api/login", { data: { email: user.email, password: user.password } });
    await phone.goto("/login");
    await phone.evaluate(() => localStorage.setItem("notes.loggedIn", "1"));

    await laptop.goto("/profile");
    await laptop.getByLabel("Current password").fill(user.password);
    await laptop.getByLabel("New password", { exact: true }).fill("a-brand-new-pw");
    await laptop.getByLabel("Confirm new password").fill("a-brand-new-pw");
    await laptop.getByRole("button", { name: "Change password" }).click();
    await expect(laptop.getByRole("status").filter({ hasText: "Password changed." })).toBeVisible();

    await laptop.goto("/dashboard");
    await expect(laptop).toHaveURL(/\/dashboard$/);
    await phone.goto("/dashboard");
    await expect(phone).toHaveURL(/\/login$/);

    await laptop.context().close();
    await phone.context().close();
  });

  test("delete the account after confirming", async ({ loggedInPage: page, user }) => {
    await addNote(page, { title: "Soon gone" });
    await page.goto("/profile");

    await page.getByLabel("Password to confirm").fill(user.password);
    await page.getByRole("button", { name: "Delete account" }).click();
    await page
      .getByRole("dialog", { name: "Delete your account?" })
      .getByRole("button", { name: "Delete account" })
      .click();

    await expect(page).toHaveURL(/\/login$/);
    const res = await page.request.post("/api/login", {
      data: { email: user.email, password: user.password },
    });
    expect(res.status()).toBe(401);
  });
});
