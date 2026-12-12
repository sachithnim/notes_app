// Helpers for checklist notes. An item is { _id?, text, done }; items made
// in the editor also get a `key` (a temporary id for React) until saved.

const BULLET = /^\s*(?:[-*•]\s*)?(?:\[( |x|X)\]\s*)?/;

// Text → items, one per non-blank line. Bullets ("- ", "* ", "• ") and
// Markdown boxes ("[ ]", "[x]") are removed; "[x]" marks the item done.
export const textToItems = (text) =>
  text
    .split("\n")
    .map((line) => {
      const box = line.match(BULLET)?.[1];
      return {
        key: newKey(),
        text: line.replace(BULLET, "").trim(),
        done: box === "x" || box === "X",
      };
    })
    .filter((item) => item.text);

// Items → text, one line per item (ticks are dropped).
export const itemsToText = (items) =>
  items
    .map((item) => item.text.trim())
    .filter(Boolean)
    .join("\n");

// { done, total } for "3/5 done".
export const checklistProgress = (items) => ({
  done: items.filter((item) => item.done).length,
  total: items.length,
});

// Unticked items first, ticked ones after, each group in its saved order.
export const sortForDisplay = (items) => [
  ...items.filter((item) => !item.done),
  ...items.filter((item) => item.done),
];

// What the API expects: no editor keys, no blank items.
export const itemsForSaving = (items) =>
  items
    .map(({ _id, text, done }) => ({
      ...(_id && { _id }),
      text: text.trim(),
      done,
    }))
    .filter((item) => item.text);

let counter = 0;
export const newKey = () => `new-${Date.now()}-${counter++}`;

// A new, empty item for the editor.
export const emptyItem = () => ({ key: newKey(), text: "", done: false });
