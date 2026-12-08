import { test, expect } from "./fixtures.js";
import { addNote, cardTitles, noteCard } from "./helpers.js";

test.describe("organizing notes", () => {
  test.beforeEach(async ({ loggedInPage: page }) => {
    // Newest first, so the list starts as: Third, Second, First.
    for (const title of ["First", "Second", "Third"]) {
      await addNote(page, { title });
    }
    expect(await cardTitles(page)).toEqual(["Third", "Second", "First"]);
  });

  test("a pinned note moves to the top, and back when unpinned", async ({
    loggedInPage: page,
  }) => {
    await noteCard(page, "First").getByRole("button", { name: "Pin note" }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["First", "Third", "Second"]);

    await noteCard(page, "First").getByRole("button", { name: "Unpin note" }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["Third", "Second", "First"]);
  });

  test("the pin survives a reload", async ({ loggedInPage: page }) => {
    await noteCard(page, "Second").getByRole("button", { name: "Pin note" }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["Second", "Third", "First"]);

    await page.reload();

    await expect.poll(() => cardTitles(page)).toEqual(["Second", "Third", "First"]);
  });

  test("archive a note, find it in the Archive and restore it", async ({
    loggedInPage: page,
  }) => {
    await noteCard(page, "Second").getByRole("button", { name: "Archive note" }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["Third", "First"]);

    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["Second"]);
    // New notes go to the main list, so there is no add button here.
    await expect(page.getByRole("button", { name: "Add note" })).toHaveCount(0);

    await noteCard(page, "Second").getByRole("button", { name: "Restore note" }).click();
    await expect(page.getByText("No archived notes.")).toBeVisible();

    await page.getByRole("button", { name: "Notes", exact: true }).click();
    await expect.poll(() => cardTitles(page)).toEqual(["Third", "Second", "First"]);
  });

  test("sort by title, and the choice is remembered", async ({ loggedInPage: page }) => {
    await page.getByLabel("Sort").selectOption({ label: "Title A–Z" });
    await expect.poll(() => cardTitles(page)).toEqual(["First", "Second", "Third"]);

    await page.reload();

    await expect(page.getByLabel("Sort")).toHaveValue("title");
    await expect.poll(() => cardTitles(page)).toEqual(["First", "Second", "Third"]);
  });
});
