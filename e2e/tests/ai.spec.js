import { test, expect } from "./fixtures.js";
import { addNote, noteCard } from "./helpers.js";

// The app runs with AI_PROVIDER=fake here: free, predictable stand-ins for
// Voyage AI and Claude. Fake embeddings match notes that share words, and
// the fake answer names the best-matching note.

const PARIS_TRIP = { title: "Paris trip", content: "Hotel in Paris costs 500 euros for the trip" };
const PARIS_PACKING = {
  title: "Paris packing",
  content: "Pack for the Paris trip: passport and charger",
};
const GROCERIES = { title: "Groceries", content: "Milk, eggs and bread" };

async function askMyNotes(page, question) {
  await page.getByRole("button", { name: "Ask my notes" }).click();
  const dialog = page.getByRole("dialog", { name: "Ask my notes" });
  await dialog.getByLabel("Question").fill(question);
  await dialog.getByRole("button", { name: "Ask", exact: true }).click();
  return dialog;
}

test.describe("AI", () => {
  test("answers a question from your notes and opens its source", async ({
    loggedInPage: page,
  }) => {
    await addNote(page, PARIS_TRIP);
    await addNote(page, GROCERIES);

    const dialog = await askMyNotes(page, "How much is the Paris hotel?");
    const answer = dialog.getByRole("region", { name: "Answer" });
    await expect(answer).toContainText("From your notes: Paris trip.");

    await answer.getByRole("button", { name: "Paris trip" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("dialog", { name: "Paris trip" })).toContainText("500 euros");
  });

  test("says so when no note is about the question", async ({ loggedInPage: page }) => {
    await addNote(page, GROCERIES);

    const dialog = await askMyNotes(page, "When is the dentist appointment?");

    await expect(dialog.getByRole("region", { name: "Answer" })).toContainText(
      "I couldn't find anything about that in your notes.",
    );
  });

  test("opens an archived note the answer used", async ({ loggedInPage: page }) => {
    await addNote(page, PARIS_TRIP);
    await noteCard(page, "Paris trip").getByRole("button", { name: "Archive note" }).click();
    await expect(noteCard(page, "Paris trip")).toHaveCount(0);

    const dialog = await askMyNotes(page, "How much is the Paris hotel?");
    await dialog.getByRole("button", { name: "Paris trip" }).click();

    const view = page.getByRole("dialog", { name: "Paris trip" });
    await expect(view).toContainText("500 euros");
    await expect(view.getByRole("button", { name: "Restore" })).toBeVisible();
  });

  test("a note lists related notes, which open on click", async ({ loggedInPage: page }) => {
    await addNote(page, PARIS_TRIP);
    await addNote(page, PARIS_PACKING);
    await addNote(page, GROCERIES);

    await noteCard(page, "Paris trip").getByRole("button", { name: "Paris trip" }).click();
    const related = page.getByRole("region", { name: "Related notes" });
    await expect(related.getByRole("button")).toHaveText(["Paris packing"]);

    await related.getByRole("button", { name: "Paris packing" }).click();
    await expect(page.getByRole("dialog", { name: "Paris packing" })).toContainText("passport");
  });
});
