// Stand-ins for the AI providers, used when AI_PROVIDER=fake: by the
// automated tests and CI, which must not need keys or spend money.
// They are predictable on purpose, so tests can say what will happen.

const FAKE_DIMENSIONS = 64;

// The words of a text, lower case, without very short ones ("a", "to").
function words(text) {
  return text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
}

// A fixed slot (0-63) for each word.
function slotOf(word) {
  let hash = 0;
  for (const char of word) hash = (hash * 31 + char.charCodeAt(0)) % FAKE_DIMENSIONS;
  return hash;
}

// "Embeddings" that count words: texts sharing words point in similar
// directions. Unlike real embeddings they know nothing about meaning
// ("car" and "vehicle" are unrelated here), which is fine for tests.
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

// "Answers" that name the best-matching note and cite it.
const fakeAnswerer = {
  answer: async ({ notes }) => ({
    answer: `From your notes: ${notes[0].title}.`,
    citedIds: [notes[0].id],
  }),
};

module.exports = { fakeEmbedder, fakeAnswerer, fakeEmbedding, FAKE_DIMENSIONS };
