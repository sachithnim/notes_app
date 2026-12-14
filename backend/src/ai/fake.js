// Predictable stand-ins for AI_PROVIDER=fake (automated tests and CI: no keys, no cost).

const FAKE_DIMENSIONS = 64;

function words(text) {
  return text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
}

function slotOf(word) {
  let hash = 0;
  for (const char of word) hash = (hash * 31 + char.charCodeAt(0)) % FAKE_DIMENSIONS;
  return hash;
}

// Counts words, so unlike real embeddings "car" and "vehicle" are unrelated.
function fakeEmbedding(text) {
  const vector = new Array(FAKE_DIMENSIONS).fill(0);
  for (const word of words(text)) vector[slotOf(word)] += 1;
  const length = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
  return length === 0 ? vector : vector.map((x) => x / length);
}

const fakeEmbedder = {
  embed: async (texts) => texts.map(fakeEmbedding),
  dimensions: FAKE_DIMENSIONS,
};

const fakeAnswerer = {
  answer: async ({ notes }) => ({
    answer: `From your notes: ${notes[0].title}.`,
    citedIds: [notes[0].id],
  }),
};

module.exports = { fakeEmbedder, fakeAnswerer, fakeEmbedding, FAKE_DIMENSIONS };
