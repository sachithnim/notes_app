// An embedding is a list of numbers (a vector) that stands for a text's
// meaning. Texts about similar things get vectors pointing in similar
// directions, so the angle between two vectors measures how alike they are.

// Cosine similarity: 1 = same direction (same meaning), 0 = unrelated.
// Voyage's vectors already have length 1, which makes this a plain dot
// product, but dividing by the lengths keeps it right for any vector.
function cosineSimilarity(a, b) {
  if (a.length !== b.length) throw new Error('Vectors must have the same length');
  let dot = 0;
  let lengthA = 0;
  let lengthB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    lengthA += a[i] * a[i];
    lengthB += b[i] * b[i];
  }
  if (lengthA === 0 || lengthB === 0) return 0;
  return dot / Math.sqrt(lengthA * lengthB);
}

// The `limit` items whose vectors are most like `target`, best first, as
// [{ item, score }]. Items scoring below `minScore` are left out.
// A user has hundreds of notes, not millions, so comparing with every one
// is fast enough and needs no special database index.
function mostSimilar(target, items, { vectorOf, limit, minScore = -1 }) {
  return items
    .map((item) => ({ item, score: cosineSimilarity(target, vectorOf(item)) }))
    .filter(({ score }) => score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = { cosineSimilarity, mostSimilar };
