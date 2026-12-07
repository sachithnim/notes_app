import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SORT, loadSort, saveSort } from "./sort";

describe("loadSort / saveSort", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("defaults to newest first", () => {
    expect(loadSort()).toBe(DEFAULT_SORT);
  });

  it("remembers the saved choice", () => {
    saveSort("title");
    expect(loadSort()).toBe("title");
  });

  it("ignores an unknown stored value", () => {
    localStorage.setItem("notes.sort", "random");
    expect(loadSort()).toBe(DEFAULT_SORT);
  });

  it("still works when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => saveSort("title")).not.toThrow();
    expect(loadSort()).toBe(DEFAULT_SORT);
  });
});
