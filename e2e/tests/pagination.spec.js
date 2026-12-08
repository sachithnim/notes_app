import { test, expect } from "./fixtures.js";

test("notes load 20 at a time with Load more", async ({ loggedInPage: page }) => {
  // 25 notes through the API: the form is tested elsewhere and would be slow.
  for (let i = 1; i <= 25; i += 1) {
    const res = await page.request.post("/api/add-note", {
      data: { title: `Note ${i}`, content: "text" },
    });
    expect(res.ok()).toBe(true);
  }
  await page.reload();

  await expect(page.getByText("20 of 25 notes")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(20);

  await page.getByRole("button", { name: "Load more (5 more)" }).click();

  await expect(page.getByRole("article")).toHaveCount(25);
  await expect(page.getByText("25 notes", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Load more/ })).toHaveCount(0);
});
