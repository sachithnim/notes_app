// True when loading a page's code failed, which after a deploy means this
// tab is running the old version: the old files it asks for are gone.
// Each browser words the error differently.
const PATTERNS = [
  /Failed to fetch dynamically imported module/i, // Chrome, Edge
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
];

export const isOutdatedAppError = (error) =>
  PATTERNS.some((pattern) => pattern.test(error?.message ?? ""));
