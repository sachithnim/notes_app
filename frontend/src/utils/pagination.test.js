import { describe, expect, it } from "vitest";
import {
  appendUnique,
  formatNoteCount,
  refreshLimit,
  PAGE_SIZE,
} from "./pagination";

const notes = (...ids) => ids.map((id) => ({ _id: id, title: `Note ${id}` }));

describe("appendUnique", () => {
  it("adds the new page after the current notes", () => {
    expect(appendUnique(notes("a", "b"), notes("c", "d"))).toEqual(
      notes("a", "b", "c", "d"),
    );
  });

  it("skips notes that are already in the list", () => {
    // A note was deleted between the two loads, so "b" slid onto page 2.
    expect(appendUnique(notes("a", "b"), notes("b", "c"))).toEqual(
      notes("a", "b", "c"),
    );
  });

  it("does not change the current list", () => {
    const current = notes("a");
    appendUnique(current, notes("b"));
    expect(current).toEqual(notes("a"));
  });
});

describe("refreshLimit", () => {
  it("asks for at least one page", () => {
    expect(refreshLimit(0)).toBe(PAGE_SIZE);
    expect(refreshLimit(5)).toBe(PAGE_SIZE);
  });

  it("rounds up to whole pages, so the next page number stays right", () => {
    expect(refreshLimit(20)).toBe(20);
    expect(refreshLimit(21)).toBe(40);
    expect(refreshLimit(39)).toBe(40);
  });

  it("never asks for more than the backend allows", () => {
    expect(refreshLimit(250)).toBe(100);
  });
});

describe("formatNoteCount", () => {
  it("says how many notes there are when all are shown", () => {
    expect(formatNoteCount(0, 0)).toBe("0 notes");
    expect(formatNoteCount(1, 1)).toBe("1 note");
    expect(formatNoteCount(12, 12)).toBe("12 notes");
  });

  it("says how many are shown out of the total otherwise", () => {
    expect(formatNoteCount(20, 57)).toBe("20 of 57 notes");
  });
});
