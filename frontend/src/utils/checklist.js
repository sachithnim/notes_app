// Items made in the editor get a temporary React `key` until saved.

const BULLET = /^\s*(?:[-*•]\s*)?(?:\[( |x|X)\]\s*)?/;

// Bullets and Markdown boxes are removed; "[x]" marks the item done.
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

export const itemsToText = (items) =>
  items
    .map((item) => item.text.trim())
    .filter(Boolean)
    .join("\n");

export const checklistProgress = (items) => ({
  done: items.filter((item) => item.done).length,
  total: items.length,
});

export const sortForDisplay = (items) => [
  ...items.filter((item) => !item.done),
  ...items.filter((item) => item.done),
];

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

export const emptyItem = () => ({ key: newKey(), text: "", done: false });
