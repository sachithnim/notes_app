import { randomUUID } from "node:crypto";
import { test as base, expect } from "@playwright/test";

// A fresh user for every test, so tests never see each other's notes and can
// run in parallel. Throwaway values; the .test domain never receives mail.
export const makeUser = () => {
  const id = randomUUID().slice(0, 8);
  return {
    fullName: "Erin Tester",
    email: `e2e-${id}@example.test`,
    password: `pw-${randomUUID()}`,
  };
};

// Signs up through the API instead of the form (the form has its own test).
// page.request shares cookies with the browser, so the login cookie it gets
// back logs the browser in. The app also needs its "logged in" hint.
export async function signUpViaApi(page, user) {
  const res = await page.request.post("/api/create-account", { data: user });
  expect(res.status(), await res.text()).toBe(201);
  await page.goto("/login");
  await page.evaluate(() => localStorage.setItem("notes.loggedIn", "1"));
}

export const test = base.extend({
  // eslint-disable-next-line no-empty-pattern
  user: async ({}, use) => use(makeUser()),

  // A page already logged in as `user`, on the (empty) dashboard.
  loggedInPage: async ({ page, user }, use) => {
    await signUpViaApi(page, user);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Notes" }).first()).toBeVisible();
    await use(page);
  },
});

export { expect };
