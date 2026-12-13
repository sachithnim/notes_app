const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');
const { fakeEmbedder, fakeAnswerer } = require('./fake');
const { createVoyageEmbedder } = require('./voyage');
const { createClaudeAnswerer } = require('./claude');

let real;

// The AI providers for AI_PROVIDER (see src/config/ai.js), or null when the
// AI features are off. Reads the settings on every call, so tests can switch
// providers. The real clients are made once and reused.
function getAi() {
  const { provider, voyageApiKey, voyageModel, claudeModel } = config.ai;
  if (provider === 'fake') {
    return { embedder: fakeEmbedder, answerer: fakeAnswerer, embeddingModel: 'fake' };
  }
  if (provider === 'claude') {
    real ??= {
      embedder: createVoyageEmbedder({ apiKey: voyageApiKey, model: voyageModel }),
      // new Anthropic() finds credentials itself: ANTHROPIC_API_KEY, or an
      // `ant auth login` profile on a developer's machine.
      answerer: createClaudeAnswerer({ client: new Anthropic(), model: claudeModel }),
      embeddingModel: voyageModel,
    };
    return real;
  }
  return null;
}

module.exports = { getAi };
