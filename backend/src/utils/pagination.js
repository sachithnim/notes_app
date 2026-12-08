const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Query values arrive as text. Only plain whole numbers count: "2" yes,
// "2.5", "-1", "1e3" or "two" no.
function parsePositiveInt(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 1 ? number : null;
}

// Reads ?page and ?limit. Both are optional: page defaults to 1, limit to 20.
// Returns { page, limit, skip } or { error } with a message.
function parsePagination(query) {
  const page = query.page === undefined ? 1 : parsePositiveInt(query.page);
  if (page === null) return { error: 'page must be a whole number of 1 or more' };

  const limit = query.limit === undefined ? DEFAULT_LIMIT : parsePositiveInt(query.limit);
  if (limit === null || limit > MAX_LIMIT) {
    return { error: `limit must be a whole number from 1 to ${MAX_LIMIT}` };
  }

  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { parsePagination, DEFAULT_LIMIT, MAX_LIMIT };
