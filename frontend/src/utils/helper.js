export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const getInitials = (name) => {
  if (!name) return "";

  const words = name.split(" ");
  let initials = "";

  for (let i = 0; i < Math.min(words.length, 2); i++) {
    initials += words[i][0];
  }

  return initials.toUpperCase();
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
