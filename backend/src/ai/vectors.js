
// 1 = same direction (same meaning), 0 = unrelated.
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

// Compares with every item: fine for hundreds of notes, no vector index needed.
function mostSimilar(target, items, { vectorOf, limit, minScore = -1 }) {
  return items
    .map((item) => ({ item, score: cosineSimilarity(target, vectorOf(item)) }))
    .filter(({ score }) => score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = { cosineSimilarity, mostSimilar };
