const config = require('../config');
const { fakeEmbedder } = require('./fake');
const { createVoyageEmbedder } = require('./voyage');

let voyage;

// The AI providers for AI_PROVIDER (see src/config/ai.js), or null when the
// AI features are off. Reads the settings on every call, so tests can switch
// providers. The real clients are made once and reused.
function getAi() {
  const { provider, voyageApiKey, voyageModel } = config.ai;
  if (provider === 'fake') {
    return { embedder: fakeEmbedder, embeddingModel: 'fake' };
  }
  if (provider === 'claude') {
    voyage ??= createVoyageEmbedder({ apiKey: voyageApiKey, model: voyageModel });
    return { embedder: voyage, embeddingModel: voyageModel };
  }
  return null;
}

module.exports = { getAi };
