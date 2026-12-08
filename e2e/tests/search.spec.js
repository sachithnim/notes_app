import { test, expect } from "./fixtures.js";
import { addNote, cardTitles, noteCard } from "./helpers.js";

test.describe("search", () => {
  test.beforeEach(async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Groceries", content: "Milk and eggs", tags: ["home"] });
    await addNote(page, { title: "Team meeting", content: "Q3 roadmap", tags: ["work"] });
    await addNote(page, { title: "Paint the fence", content: "Buy white paint", tags: ["home"] });
  });

  test("filters the notes as you type", async ({ loggedInPage: page }) => {
    await page.getByLabel("Search notes").fill("roadmap");

    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(noteCard(page, "Team meeting")).toBeVisible();
    await expect(page.getByText('matching "roadmap"')).toBeVisible();
  });

  test("clearing the search shows every note again", async ({ loggedInPage: page }) => {
    await page.getByLabel("Search notes").fill("paint");
    await expect(page.getByRole("article")).toHaveCount(1);

    await page.getByRole("button", { name: "Clear search" }).click();

    await expect(page.getByRole("article")).toHaveCount(3);
    await expect(page.getByLabel("Search notes")).toHaveValue("");
  });

  test("says so when nothing matches", async ({ loggedInPage: page }) => {
    await page.getByLabel("Search notes").fill("holiday");

    await expect(page.getByText('No notes match "holiday".')).toBeVisible();
  });

  test("clicking a tag shows the notes with that tag", async ({ loggedInPage: page }) => {
    await noteCard(page, "Groceries").getByRole("button", { name: "Show notes tagged home" }).click();

    await expect(page.getByLabel("Search notes")).toHaveValue("home");
    await expect(page.getByRole("article")).toHaveCount(2);
    expect((await cardTitles(page)).sort()).toEqual(["Groceries", "Paint the fence"]);
  });

  test("the / key jumps to the search box", async ({ loggedInPage: page }) => {
    await page.keyboard.press("/");

    await expect(page.getByLabel("Search notes")).toBeFocused();
  });
});
