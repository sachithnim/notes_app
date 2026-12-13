const { fakeEmbedder, FAKE_DIMENSIONS } = require('../src/ai/fake');
const { cosineSimilarity } = require('../src/ai/vectors');

describe('fake embedder', () => {
  it('gives the same vector for the same text, with a length of 1', async () => {
    const [a, b] = await fakeEmbedder.embed(['Paint the fence', 'paint THE fence!'], 'document');

    expect(a).toHaveLength(FAKE_DIMENSIONS);
    expect(a).toEqual(b);
    expect(cosineSimilarity(a, a)).toBeCloseTo(1);
  });

  it('finds texts that share words more alike than texts that do not', async () => {
    const [fence, paint, cake] = await fakeEmbedder.embed(
      ['Paint the garden fence', 'Which paint for the fence?', 'Chocolate cake recipe'],
      'document'
    );

    expect(cosineSimilarity(fence, paint)).toBeGreaterThan(cosineSimilarity(fence, cake));
  });

  it('gives an all-zero vector for text without words', async () => {
    const [empty] = await fakeEmbedder.embed(['!!'], 'query');
    expect(empty.every((x) => x === 0)).toBe(true);
  });
});
