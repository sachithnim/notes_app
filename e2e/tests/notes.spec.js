import { test, expect } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

test.describe("notes", () => {
  test("create a note and see it on the dashboard", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Groceries", content: "Milk and eggs", tags: ["home"] });

    const card = noteCard(page, "Groceries");
    await expect(card).toContainText("Milk and eggs");
    await expect(card).toContainText("#home");
    await expect(page.getByRole("status").filter({ hasText: "Note added successfully" })).toBeVisible();
    await expect(page.getByText("1 note", { exact: true })).toBeVisible();
  });

  test("open a note to read all of it", async ({ loggedInPage: page }) => {
    const longText = "Line one\nLine two\nLine three\nLine four\nLine five";
    await addNote(page, { title: "Long note", content: longText });

    await noteCard(page, "Long note").getByRole("button", { name: "Long note" }).click();

    const view = page.getByRole("dialog");
    await expect(view).toContainText("Line five");
    await view.getByRole("button", { name: "Close" }).click();
    await expect(view).toBeHidden();
  });

  test("edit a note", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Draft", content: "First version" });

    await noteCard(page, "Draft").getByRole("button", { name: "Edit note" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel("TITLE")).toHaveValue("Draft");
    await dialog.getByLabel("TITLE").fill("Final");
    await dialog.getByLabel("CONTENT").fill("Second version");
    await dialog.getByRole("button", { name: "UPDATE", exact: true }).click();

    await expect(noteCard(page, "Final")).toContainText("Second version");
    await expect(noteCard(page, "Draft")).toHaveCount(0);
  });

  test("delete moves the note to Trash at once; Undo brings it back", async ({
    loggedInPage: page,
  }) => {
    await addNote(page, { title: "Old list" });
    const card = noteCard(page, "Old list");

    await card.getByRole("button", { name: "Delete note" }).click();
    await expect(card).toHaveCount(0);
    await expect(page.getByText("Start creating your first note!")).toBeVisible();

    await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
    await expect(card).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Note restored" })).toBeVisible();
  });

  test("notes are kept after a reload", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Still here" });

    await page.reload();

    await expect(noteCard(page, "Still here")).toBeVisible();
  });
});
