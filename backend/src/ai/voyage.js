const { AiUnavailableError } = require('./errors');

const ENDPOINT = 'https://ai.mongodb.com/v1/embeddings';
// 512 numbers per note instead of the default 1024: half the storage, and
// Voyage's vectors are made so that a shorter one keeps most of the meaning.
const DIMENSIONS = 512;
// Texts per request; the API takes up to 1000, smaller batches fail smaller.
const BATCH_SIZE = 128;
const TIMEOUT_MS = 15000;
// The free tier allows 3 requests a minute; on a 429 wait this long at most, once.
const MAX_RETRY_WAIT_MS = 20000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry-After in seconds, or the longest wait if Voyage doesn't say. null: too long to wait.
function retryWaitMs(res) {
  const seconds = Number(res.headers?.get?.('retry-after') ?? NaN);
  if (!Number.isFinite(seconds) || seconds < 0) return MAX_RETRY_WAIT_MS;
  const ms = seconds * 1000;
  return ms <= MAX_RETRY_WAIT_MS ? ms : null;
}

// input_type tells Voyage which side of a search a text is on: "document"
// for notes, "query" for a question. It embeds each a little differently,
// which makes questions find the right notes more often.
function createVoyageEmbedder({ apiKey, model, fetchImpl = fetch, wait = sleep }) {
  async function send(texts, inputType) {
    try {
      return await fetchImpl(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          input: texts,
          model,
          input_type: inputType,
          output_dimension: DIMENSIONS,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      throw new AiUnavailableError('Could not reach Voyage AI', { cause: err });
    }
  }

  async function embedBatch(texts, inputType) {
    let res = await send(texts, inputType);
    if (res.status === 429) {
      const ms = retryWaitMs(res);
      if (ms !== null) {
        await wait(ms);
        res = await send(texts, inputType);
      }
    }
    if (!res.ok) {
      // The status only: the body could echo parts of the request.
      throw new AiUnavailableError(`Voyage AI answered ${res.status}`, {
        busy: res.status === 429,
      });
    }
    const { data } = await res.json();
    // Results carry the index of their input; don't rely on their order.
    return [...data].sort((a, b) => a.index - b.index).map((d) => d.embedding);
  }

  // One vector per text, in the same order.
  async function embed(texts, inputType) {
    const vectors = [];
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      vectors.push(...(await embedBatch(texts.slice(i, i + BATCH_SIZE), inputType)));
    }
    return vectors;
  }

  return { embed, dimensions: DIMENSIONS };
}

module.exports = { createVoyageEmbedder, ENDPOINT, DIMENSIONS, BATCH_SIZE, MAX_RETRY_WAIT_MS };
