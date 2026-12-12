// The longest address mail servers accept; the API rejects longer ones too.
// Checked first, because the regex gets slow on very long input.
export const MAX_EMAIL_LENGTH = 254;

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email.length <= MAX_EMAIL_LENGTH && regex.test(email);
};

// "Sachith  Wasala" -> "SW". Splitting on any run of whitespace (and dropping
// empty pieces) avoids reading the first letter of an empty "word".
export const getInitials = (name) => {
  if (!name) return "";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

export const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const MAX_TAG_LENGTH = 30;

// Adds a typed tag to the list: trims it, drops a leading "#", ignores empty
// text and duplicates. Returns a new array (never changes the one passed in).
export const addTag = (tags, text) => {
  const tag = text.trim().replace(/^#/, "").trim();
  if (!tag || tags.includes(tag)) return tags;
  return [...tags, tag];
};
