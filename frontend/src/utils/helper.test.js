import { describe, expect, it } from "vitest";
import { addTag, formatDate, getInitials, validateEmail } from "./helper";

describe("validateEmail", () => {
  it.each(["a@b.co", "first.last@example.com"])("accepts %s", (email) => {
    expect(validateEmail(email)).toBe(true);
  });

  it.each(["", "plain", "no@tld", "has space@example.com"])(
    "rejects %j",
    (email) => {
      expect(validateEmail(email)).toBe(false);
    },
  );
});

describe("getInitials", () => {
  it("uses the first letter of the first two words", () => {
    expect(getInitials("sachith wasala")).toBe("SW");
    expect(getInitials("Ann Marie Smith")).toBe("AM");
  });

  it("ignores extra spaces between and around words", () => {
    expect(getInitials("Sachith  Wasala")).toBe("SW");
    expect(getInitials("  ann   marie ")).toBe("AM");
    expect(getInitials("   ")).toBe("");
  });

  it("handles a single word and an empty name", () => {
    expect(getInitials("Ann")).toBe("A");
    expect(getInitials("")).toBe("");
    expect(getInitials(undefined)).toBe("");
  });
});

describe("formatDate", () => {
  it("formats as day, short month, year", () => {
    expect(formatDate("2026-12-08T10:00:00Z")).toBe("8 Dec 2026");
  });

  it("returns an empty string for a missing date", () => {
    expect(formatDate(null)).toBe("");
  });
});

describe("addTag", () => {
  it("adds a trimmed tag and drops a leading #", () => {
    expect(addTag(["a"], "  #work ")).toEqual(["a", "work"]);
  });

  it("ignores empty text and duplicates", () => {
    const tags = ["work"];
    expect(addTag(tags, "   ")).toBe(tags);
    expect(addTag(tags, "#")).toBe(tags);
    expect(addTag(tags, "work")).toBe(tags);
  });

  it("does not change the array passed in", () => {
    const tags = ["a"];
    addTag(tags, "b");
    expect(tags).toEqual(["a"]);
  });
});
