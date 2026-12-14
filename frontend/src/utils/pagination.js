export const PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Pages count by position, so after an add or delete a note can repeat.
export const appendUnique = (current, next) => {
  const seen = new Set(current.map((note) => note._id));
  return [...current, ...next.filter((note) => !seen.has(note._id))];
};

// Whole pages, so reloading doesn't snap "Load more" back to page 1.
export const refreshLimit = (loadedCount) => {
  const pages = Math.max(1, Math.ceil(loadedCount / PAGE_SIZE));
  return Math.min(pages * PAGE_SIZE, MAX_PAGE_SIZE);
};

export const formatNoteCount = (shown, total) => {
  const noun = total === 1 ? "note" : "notes";
  return shown < total ? `${shown} of ${total} ${noun}` : `${total} ${noun}`;
};
