import { describe, expect, it } from "vitest";
import { isOutdatedAppError } from "./outdated-app";

describe("isOutdatedAppError", () => {
  it.each([
    [
      "Chrome",
      "Failed to fetch dynamically imported module: https://notes.app/assets/Home-a1b2.js",
    ],
    [
      "Firefox",
      "error loading dynamically imported module: https://notes.app/assets/Home-a1b2.js",
    ],
    ["Safari", "Importing a module script failed."],
  ])("recognises %s's error", (browser, message) => {
    expect(isOutdatedAppError(new TypeError(message))).toBe(true);
  });

  it("ignores other errors", () => {
    expect(isOutdatedAppError(new TypeError("x is undefined"))).toBe(false);
    expect(isOutdatedAppError(undefined)).toBe(false);
  });
});
