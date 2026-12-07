import { describe, expect, it } from "vitest";
import { formatDateTime, isEdited, timeAgo } from "./time";

const NOW = new Date("2026-12-08T12:00:00Z").getTime();
const ago = (seconds) => new Date(NOW - seconds * 1000).toISOString();

describe("timeAgo", () => {
  it.each([
    [0, "just now"],
    [59, "just now"],
    [60, "1 minute ago"],
    [5 * 60, "5 minutes ago"],
    [60 * 60, "1 hour ago"],
    [3 * 60 * 60, "3 hours ago"],
    [24 * 60 * 60, "yesterday"],
    [3 * 24 * 60 * 60, "3 days ago"],
    [7 * 24 * 60 * 60, "last week"],
    [21 * 24 * 60 * 60, "3 weeks ago"],
    [60 * 24 * 60 * 60, "2 months ago"],
    [400 * 24 * 60 * 60, "last year"],
  ])("%i seconds ago -> %s", (seconds, text) => {
    expect(timeAgo(ago(seconds), NOW)).toBe(text);
  });

  it("treats a date slightly in the future (clock skew) as just now", () => {
    expect(timeAgo(ago(-30), NOW)).toBe("just now");
  });
});

describe("isEdited", () => {
  it("is false for a note that was never edited", () => {
    expect(isEdited(ago(100), ago(100))).toBe(false);
  });

  it("is true when updatedOn is later than createdOn", () => {
    expect(isEdited(ago(100), ago(10))).toBe(true);
  });

  it("is false when a date is missing", () => {
    expect(isEdited(ago(100), undefined)).toBe(false);
  });
});

describe("formatDateTime", () => {
  it("includes the date and the time", () => {
    expect(formatDateTime("2026-12-08T12:00:00Z")).toMatch(
      /8 Dec 2026, \d{2}:\d{2}/,
    );
  });
});
