import { test, expect } from "./fixtures.js";

test.describe("keyboard shortcuts", () => {
  test("N opens a new note, and is ignored while typing", async ({ loggedInPage: page }) => {
    await page.keyboard.press("n");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel("TITLE")).toBeVisible();

    // Typing "n" inside the dialog must not open anything else.
    await dialog.getByLabel("TITLE").fill("");
    await dialog.getByLabel("TITLE").pressSequentially("note");
    await expect(dialog.getByLabel("TITLE")).toHaveValue("note");
    await expect(page.getByRole("dialog")).toHaveCount(1);
  });

  test("? lists the shortcuts and Esc closes the list", async ({ loggedInPage: page }) => {
    await page.keyboard.press("?");
    const list = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(list).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
  });
});
