const { cosineSimilarity, mostSimilar } = require('../src/ai/vectors');

describe('cosineSimilarity', () => {
  it('is 1 for the same direction, 0 at right angles and -1 for opposites', () => {
    expect(cosineSimilarity([1, 0], [3, 0])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 2])).toBeCloseTo(0);
    expect(cosineSimilarity([1, 1], [-1, -1])).toBeCloseTo(-1);
  });

  it('is 0 for an all-zero vector instead of dividing by zero', () => {
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
  });

  it('refuses vectors of different lengths', () => {
    expect(() => cosineSimilarity([1], [1, 2])).toThrow('same length');
  });
});

describe('mostSimilar', () => {
  const items = [
    { name: 'east', v: [1, 0] },
    { name: 'north-east', v: [1, 1] },
    { name: 'north', v: [0, 1] },
    { name: 'west', v: [-1, 0] },
  ];
  const names = (results) => results.map(({ item }) => item.name);

  it('returns the closest items first, up to the limit', () => {
    const results = mostSimilar([1, 0.1], items, { vectorOf: (i) => i.v, limit: 2 });

    expect(names(results)).toEqual(['east', 'north-east']);
    expect(results[0].score).toBeGreaterThan(results[1].score);
  });

  it('leaves out items below the minimum score', () => {
    const results = mostSimilar([1, 0], items, { vectorOf: (i) => i.v, limit: 10, minScore: 0.5 });

    expect(names(results)).toEqual(['east', 'north-east']);
  });
});
