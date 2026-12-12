import { test, expect } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

// Opens "Add note", switches it to a checklist and types the items.
async function addChecklist(page, title, items) {
  await page.getByRole("button", { name: "Add note" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("TITLE").fill(title);
  await dialog.getByRole("button", { name: "Checklist" }).click();
  for (const item of items) {
    await dialog.getByLabel("New item").fill(item);
    await dialog.getByLabel("New item").press("Enter");
  }
  await dialog.getByRole("button", { name: "ADD", exact: true }).click();
  await expect(dialog).toBeHidden();
  return noteCard(page, title);
}

test.describe("checklists", () => {
  test("make a checklist and tick items on its card", async ({
    loggedInPage: page,
  }) => {
    const card = await addChecklist(page, "Shopping", [
      "Milk",
      "Eggs",
      "Bread",
    ]);
    await expect(card).toContainText("0/3 done");

    // The tick shows before the server answers, so wait for the save itself.
    const saved = page.waitForResponse((res) =>
      res.url().includes("/update-note-item/"),
    );
    await card.getByRole("checkbox", { name: "Eggs" }).check();

    await expect(card).toContainText("1/3 done");
    expect((await saved).status()).toBe(200);
    // Ticking doesn't open the note.
    await expect(page.getByRole("dialog")).toBeHidden();

    // The tick was saved, not just shown.
    await page.reload();
    await expect(
      noteCard(page, "Shopping").getByRole("checkbox", { name: "Eggs" }),
    ).toBeChecked();
  });

  test("the card shows the first five items; the view shows all of them", async ({
    loggedInPage: page,
  }) => {
    const items = ["One", "Two", "Three", "Four", "Five", "Six", "Seven"];
    const card = await addChecklist(page, "Long list", items);
    await expect(card.getByRole("checkbox")).toHaveCount(5);
    await expect(card).toContainText("+2 more");

    await card.getByRole("button", { name: "Long list" }).click();
    const view = page.getByRole("dialog");
    await view.getByRole("checkbox", { name: "Seven" }).check();

    await expect(view).toContainText("1/7 done");
    await view.getByRole("button", { name: "Close" }).click();
    await expect(card).toContainText("1/7 done");
  });

  test("turn a text note into a checklist, one item per line", async ({
    loggedInPage: page,
  }) => {
    await addNote(page, { title: "Packing", content: "Passport\nCharger" });

    await noteCard(page, "Packing")
      .getByRole("button", { name: "Edit note" })
      .click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Checklist" }).click();
    await expect(dialog.getByLabel("Item 1", { exact: true })).toHaveValue(
      "Passport",
    );
    await expect(dialog.getByLabel("Item 2", { exact: true })).toHaveValue(
      "Charger",
    );
    await dialog.getByRole("button", { name: "UPDATE", exact: true }).click();

    const card = noteCard(page, "Packing");
    await expect(card.getByRole("checkbox", { name: "Charger" })).toBeVisible();
    await expect(card).toContainText("0/2 done");
  });

  test("search finds a checklist by an item's text", async ({
    loggedInPage: page,
  }) => {
    await addChecklist(page, "Hardware store", ["Screws", "Paint"]);
    await addNote(page, { title: "Other note", content: "Nothing here" });

    await page.getByLabel("Search notes").fill("paint");

    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(noteCard(page, "Hardware store")).toBeVisible();
    await expect(noteCard(page, "Other note")).toHaveCount(0);
  });
});
