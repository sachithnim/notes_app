const config = require('../config');
const { fakeEmbedder, fakeAnswerer } = require('./fake');
const { createVoyageEmbedder } = require('./voyage');
const { createGroqAnswerer } = require('./groq');

let real;

// Reads config.ai on every call, so tests can switch providers.
function getAi() {
  const { provider, voyageApiKey, voyageModel, groqApiKey, groqModel } = config.ai;
  if (provider === 'fake') {
    return { embedder: fakeEmbedder, answerer: fakeAnswerer, embeddingModel: 'fake' };
  }
  if (provider === 'groq') {
    real ??= {
      embedder: createVoyageEmbedder({ apiKey: voyageApiKey, model: voyageModel }),
      answerer: createGroqAnswerer({ apiKey: groqApiKey, model: groqModel }),
      embeddingModel: voyageModel,
    };
    return real;
  }
  return null;
}

module.exports = { getAi };
