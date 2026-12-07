// Turns a past date into text like "just now", "5 minutes ago" or "yesterday",
// using the browser's built-in Intl.RelativeTimeFormat (no library needed).
const UNITS = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

// numeric: "auto" says "yesterday" instead of "1 day ago".
const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const timeAgo = (date, now = Date.now()) => {
  const seconds = Math.round((now - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";

  for (const [unit, unitSeconds] of UNITS) {
    if (seconds >= unitSeconds) {
      return formatter.format(-Math.floor(seconds / unitSeconds), unit);
    }
  }
  return "just now";
};

// A new note has createdOn === updatedOn; anything later is a real edit
// (pinning doesn't change updatedOn). The 1 s margin ignores tiny clock noise.
export const isEdited = (createdOn, updatedOn) =>
  Boolean(createdOn && updatedOn) &&
  new Date(updatedOn) - new Date(createdOn) > 1000;

// Full local date and time for tooltips, e.g. "8 Dec 2026, 14:05".
export const formatDateTime = (date) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
