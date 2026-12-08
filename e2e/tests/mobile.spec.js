import { test, expect } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

// Runs in the "phone" project only (360 px wide touch screen, see the config).

const hasNoSideways = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.describe("on a phone", () => {
  test("the login page fits the screen", async ({ page }) => {
    await page.goto("/login");

    expect(await hasNoSideways(page)).toBe(true);
    await expect(page.getByRole("button", { name: "Login" })).toBeInViewport();
  });

  test("the dashboard fits, and the search box gets its own row", async ({
    loggedInPage: page,
  }) => {
    await addNote(page, { title: "Phone note", tags: ["mobile"] });

    expect(await hasNoSideways(page)).toBe(true);
    const search = await page.getByLabel("Search notes").boundingBox();
    expect(search.width).toBeGreaterThan(250);
  });

  test("note buttons are at least 44 px to tap", async ({ loggedInPage: page }) => {
    await addNote(page, { title: "Tap me" });

    for (const name of ["Pin note", "Archive note", "Edit note", "Delete note"]) {
      const box = await noteCard(page, "Tap me").getByRole("button", { name }).boundingBox();
      expect(box.width, name).toBeGreaterThanOrEqual(44);
      expect(box.height, name).toBeGreaterThanOrEqual(44);
    }
  });
});
