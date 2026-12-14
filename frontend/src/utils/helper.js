// Checked before the regex, which gets slow on very long input.
export const MAX_EMAIL_LENGTH = 254;

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email.length <= MAX_EMAIL_LENGTH && regex.test(email);
};

// Splitting on runs of whitespace avoids reading an empty "word".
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

export const addTag = (tags, text) => {
  const tag = text.trim().replace(/^#/, "").trim();
  if (!tag || tags.includes(tag)) return tags;
  return [...tags, tag];
};
