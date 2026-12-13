import { test, expect } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

// Deletes a note from its card (it goes to Trash) and waits until it's gone.
async function deleteNote(page, title) {
  await noteCard(page, title).getByRole("button", { name: "Delete note" }).click();
  await expect(noteCard(page, title)).toHaveCount(0);
}

const openTrash = (page) => page.getByRole("button", { name: "Trash", exact: true }).click();

test.describe("trash", () => {
  test("a deleted note waits in Trash and can be restored", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Recipes", content: "Pancakes" });
    await deleteNote(page, "Recipes");

    await openTrash(page);
    const card = noteCard(page, "Recipes");
    await expect(card).toContainText("Deleted just now");
    await expect(card).toContainText("30 days left");
    // Notes in Trash can't be changed until they're restored.
    await expect(card.getByRole("button", { name: "Edit note" })).toHaveCount(0);

    await card.getByRole("button", { name: "Restore note" }).click();
    await expect(card).toHaveCount(0);
    await expect(page.getByText("Trash is empty.")).toBeVisible();

    await page.getByRole("button", { name: "Notes", exact: true }).click();
    await expect(noteCard(page, "Recipes")).toBeVisible();
  });

  test("delete forever asks first, then the note is gone for good", async ({
    loggedInPage: page,
  }) => {
    await addNote(page, { title: "Draft" });
    await deleteNote(page, "Draft");
    await openTrash(page);

    await noteCard(page, "Draft").getByRole("button", { name: "Delete forever" }).click();
    const confirm = page.getByRole("dialog", { name: "Delete forever?" });
    await confirm.getByRole("button", { name: "Cancel" }).click();
    await expect(noteCard(page, "Draft")).toBeVisible();

    await noteCard(page, "Draft").getByRole("button", { name: "Delete forever" }).click();
    await confirm.getByRole("button", { name: "Delete forever" }).click();
    await expect(noteCard(page, "Draft")).toHaveCount(0);

    // Not in Trash after a reload, and not back in the notes either.
    await page.reload();
    await expect(page.getByText("Start creating your first note!")).toBeVisible();
  });

  test("Empty Trash removes everything in it, and only that", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Keep me" });
    await addNote(page, { title: "Old one" });
    await addNote(page, { title: "Old two" });
    await deleteNote(page, "Old one");
    await deleteNote(page, "Old two");

    await openTrash(page);
    await expect(page.getByRole("article")).toHaveCount(2);
    await page.getByRole("button", { name: "Empty Trash" }).click();
    const confirm = page.getByRole("dialog", { name: "Empty Trash?" });
    await expect(confirm).toContainText("All 2 notes");
    await confirm.getByRole("button", { name: "Empty Trash" }).click();

    await expect(page.getByText("Trash is empty.")).toBeVisible();
    await page.getByRole("button", { name: "Notes", exact: true }).click();
    await expect(noteCard(page, "Keep me")).toBeVisible();
  });

  test("search leaves Trash out, and finds notes inside Trash", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Paint the fence" });
    await addNote(page, { title: "Paint the door" });
    await deleteNote(page, "Paint the door");

    await page.getByLabel("Search notes").fill("paint");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(noteCard(page, "Paint the fence")).toBeVisible();

    await page.getByRole("button", { name: "Clear search" }).click();
    await openTrash(page);
    await page.getByLabel("Search notes").fill("paint");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(noteCard(page, "Paint the door")).toBeVisible();
  });
});
