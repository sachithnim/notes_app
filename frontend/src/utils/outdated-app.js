// After a deploy the old files are gone; browsers word the error differently.
const PATTERNS = [
  /Failed to fetch dynamically imported module/i, // Chrome, Edge
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
];

export const isOutdatedAppError = (error) =>
  PATTERNS.some((pattern) => pattern.test(error?.message ?? ""));
