const { createVoyageEmbedder, ENDPOINT, BATCH_SIZE } = require('../src/ai/voyage');

// A stand-in for fetch: answers with one [index, length] vector per input,
// listed in reverse order to check the results are put back in order.
function fakeFetch() {
  return jest.fn(async (url, options) => {
    const { input } = JSON.parse(options.body);
    const data = input.map((text, index) => ({ index, embedding: [index, text.length] }));
    return { ok: true, json: async () => ({ data: data.reverse() }) };
  });
}

describe('Voyage embedder', () => {
  it('asks Atlas for 512-number embeddings of the right type, with the key', async () => {
    const fetchImpl = fakeFetch();
    const voyage = createVoyageEmbedder({ apiKey: 'secret', model: 'voyage-4-lite', fetchImpl });

    const vectors = await voyage.embed(['a', 'bb'], 'document');

    expect(vectors).toEqual([
      [0, 1],
      [1, 2],
    ]);
    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(options.headers.Authorization).toBe('Bearer secret');
    expect(JSON.parse(options.body)).toEqual({
      input: ['a', 'bb'],
      model: 'voyage-4-lite',
      input_type: 'document',
      output_dimension: 512,
    });
  });

  it('sends long lists in batches and keeps the order', async () => {
    const fetchImpl = fakeFetch();
    const voyage = createVoyageEmbedder({ apiKey: 'k', model: 'm', fetchImpl });
    const texts = Array.from({ length: BATCH_SIZE + 2 }, (_, i) => 'x'.repeat(i));

    const vectors = await voyage.embed(texts, 'document');

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(vectors.map((v) => v[1])).toEqual(texts.map((t) => t.length));
  });

  it('reports an error answer as AI unavailable, without the body', async () => {
    const fetchImpl = jest.fn(async () => ({ ok: false, status: 401, json: async () => ({}) }));
    const voyage = createVoyageEmbedder({ apiKey: 'k', model: 'm', fetchImpl });

    await expect(voyage.embed(['a'], 'query')).rejects.toMatchObject({
      name: 'AiUnavailableError',
      message: 'Voyage AI answered 401',
    });
  });

  it('reports a network failure as AI unavailable', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('fetch failed');
    });
    const voyage = createVoyageEmbedder({ apiKey: 'k', model: 'm', fetchImpl });

    await expect(voyage.embed(['a'], 'query')).rejects.toMatchObject({
      name: 'AiUnavailableError',
      message: 'Could not reach Voyage AI',
    });
  });
});
