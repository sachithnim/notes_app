export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "updated", label: "Recently edited" },
  { value: "title", label: "Title A–Z" },
];

export const DEFAULT_SORT = "newest";
const STORAGE_KEY = "notes.sort";

const isValidSort = (value) =>
  SORT_OPTIONS.some((option) => option.value === value);

export const loadSort = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isValidSort(saved) ? saved : DEFAULT_SORT;
  } catch {
    // Storage can be blocked (some private browsing modes).
    return DEFAULT_SORT;
  }
};

export const saveSort = (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Not being able to remember the choice is fine.
  }
};
