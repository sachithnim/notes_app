import { describe, expect, it } from "vitest";
import {
  checklistProgress,
  emptyItem,
  itemsForSaving,
  itemsToText,
  sortForDisplay,
  textToItems,
} from "./checklist";

const strip = (items) => items.map(({ text, done }) => ({ text, done }));

describe("textToItems", () => {
  it("makes one item per non-blank line", () => {
    expect(strip(textToItems("Milk\n\n  Eggs  \n"))).toEqual([
      { text: "Milk", done: false },
      { text: "Eggs", done: false },
    ]);
  });

  it("removes bullets and reads Markdown check boxes", () => {
    expect(
      strip(textToItems("- Milk\n* Eggs\n• Bread\n- [x] Tea\n[ ] Rice")),
    ).toEqual([
      { text: "Milk", done: false },
      { text: "Eggs", done: false },
      { text: "Bread", done: false },
      { text: "Tea", done: true },
      { text: "Rice", done: false },
    ]);
  });

  it("gives every item its own key for React", () => {
    const [a, b] = textToItems("A\nB");
    expect(a.key).toBeTruthy();
    expect(a.key).not.toBe(b.key);
  });
});

describe("itemsToText", () => {
  it("puts each item on its own line, skipping blank ones", () => {
    expect(
      itemsToText([
        { text: "Milk", done: true },
        { text: "  ", done: false },
        { text: " Eggs ", done: false },
      ]),
    ).toBe("Milk\nEggs");
  });
});

describe("checklistProgress", () => {
  it("counts the ticked items", () => {
    expect(
      checklistProgress([{ done: true }, { done: false }, { done: true }]),
    ).toEqual({ done: 2, total: 3 });
  });
});

describe("sortForDisplay", () => {
  it("puts ticked items last, keeping each group's order", () => {
    const items = [
      { text: "A", done: true },
      { text: "B", done: false },
      { text: "C", done: true },
      { text: "D", done: false },
    ];
    expect(sortForDisplay(items).map((item) => item.text)).toEqual([
      "B",
      "D",
      "A",
      "C",
    ]);
  });
});

describe("itemsForSaving", () => {
  it("drops editor keys and blank items, and keeps saved ids", () => {
    expect(
      itemsForSaving([
        { _id: "abc", key: "k1", text: " Milk ", done: true },
        { key: "k2", text: "Eggs", done: false },
        { ...emptyItem() },
      ]),
    ).toEqual([
      { _id: "abc", text: "Milk", done: true },
      { text: "Eggs", done: false },
    ]);
  });
});
