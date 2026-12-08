import { expect } from "@playwright/test";

// Fills in the "Add note" dialog and saves it.
export async function addNote(page, { title, content = "Some text", tags = [] }) {
  await page.getByRole("button", { name: "Add note" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("TITLE").fill(title);
  await dialog.getByLabel("CONTENT").fill(content);
  for (const tag of tags) {
    await dialog.getByLabel("New tag").fill(tag);
    await dialog.getByLabel("New tag").press("Enter");
  }
  await dialog.getByRole("button", { name: "ADD", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(noteCard(page, title)).toBeVisible();
}

// The card of a note on the dashboard (an <article> named by its title).
export const noteCard = (page, title) => page.getByRole("article", { name: title, exact: true });

// Titles of the cards on screen, in order.
export const cardTitles = (page) =>
  page.getByRole("article").evaluateAll((cards) => cards.map((c) => c.getAttribute("aria-label")));
