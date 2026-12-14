const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');
const { fakeEmbedder, fakeAnswerer } = require('./fake');
const { createVoyageEmbedder } = require('./voyage');
const { createClaudeAnswerer } = require('./claude');
const { createGroqAnswerer } = require('./groq');

const real = {};

// Reads config.ai on every call, so tests can switch providers.
function getAi() {
  const { provider, voyageApiKey, voyageModel, claudeModel, groqApiKey, groqModel } = config.ai;
  if (provider === 'fake') {
    return { embedder: fakeEmbedder, answerer: fakeAnswerer, embeddingModel: 'fake' };
  }
  if (provider === 'claude' || provider === 'groq') {
    real[provider] ??= {
      embedder: createVoyageEmbedder({ apiKey: voyageApiKey, model: voyageModel }),
      answerer:
        provider === 'claude'
          ? createClaudeAnswerer({ client: new Anthropic(), model: claudeModel })
          : createGroqAnswerer({ apiKey: groqApiKey, model: groqModel }),
      embeddingModel: voyageModel,
    };
    return real[provider];
  }
  return null;
}

module.exports = { getAi };
