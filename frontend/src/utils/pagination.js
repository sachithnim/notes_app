// How many notes one "page" holds; the backend's default and maximum.
export const PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Adds a newly loaded page to the list, skipping notes that are already
// there. Pages are counted by position, so if a note was added or deleted in
// between, the next page can repeat a note from the previous one.
export const appendUnique = (current, next) => {
  const seen = new Set(current.map((note) => note._id));
  return [...current, ...next.filter((note) => !seen.has(note._id))];
};

// How many notes to ask for when reloading the list after a change: as many
// whole pages as are on screen now (so "Load more" doesn't snap back to the
// first 20), at least one page and at most what the backend allows.
export const refreshLimit = (loadedCount) => {
  const pages = Math.max(1, Math.ceil(loadedCount / PAGE_SIZE));
  return Math.min(pages * PAGE_SIZE, MAX_PAGE_SIZE);
};

// "1 note", "12 notes", or "20 of 57 notes" while not all are loaded.
export const formatNoteCount = (shown, total) => {
  const noun = total === 1 ? "note" : "notes";
  return shown < total ? `${shown} of ${total} ${noun}` : `${total} ${noun}`;
};
